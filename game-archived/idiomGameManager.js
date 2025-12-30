import { database } from '../database.js';
import { broadcastUserRoles, broadcastUserList, broadcastOnlineUsers, sendSystemMessage } from '../socket/broadcasters.js';
import { logger } from '../utils/logger.js';

export const ROOM_STATE = {
    WAITING: 'WAITING',
    PLAYING: 'PLAYING',
    FINISHED: 'FINISHED'
};

export class GameRoom {
    constructor(id, creator, settings) {
        this.id = id;
        this.creatorUuid = creator.uuid;
        this.creatorName = creator.username;
        this.settings = {
            maxPlayers: parseInt(settings.maxPlayers) || 10,
            minPlayers: parseInt(settings.minPlayers) || 2,
            turnTime: parseInt(settings.turnTime) || 30,
            muteDuration: parseInt(settings.muteDuration) || 5,
            assemblyTimeout: parseInt(settings.assemblyTimeout) || 60
        };
        this.state = ROOM_STATE.WAITING;
        this.participants = new Map(); // uuid -> { username, socketId }
        this.playersList = [];
        this.currentTurnIndex = -1;
        this.lastIdiom = '';
        this.lastIdiomPlayer = null;
        this.assemblyEndTime = Date.now() + this.settings.assemblyTimeout * 1000;
        this.timer = null;
        this.votes = new Map();
        this.systemMuteCounts = new Map();
        this.currentChallenge = null;
    }

    addParticipant(uuid, username, socketId) {
        if (this.participants.size >= this.settings.maxPlayers) return false;
        this.participants.set(uuid, { username, socketId });
        return true;
    }

    removeParticipant(uuid) {
        const p = this.participants.get(uuid);
        this.participants.delete(uuid);
        if (this.state === ROOM_STATE.PLAYING) {
            this.playersList = this.playersList.filter(id => id !== uuid);
        }
        return p;
    }

    broadcast(io, event, data) {
        io.to(`room_${this.id}`).emit(event, data);
    }

    getStateUpdate() {
        const currentUuid = this.playersList[this.currentTurnIndex];
        const currentP = currentUuid ? this.participants.get(currentUuid) : null;

        return {
            id: this.id,
            state: this.state,
            creatorName: this.creatorName,
            settings: this.settings,
            playerCount: this.participants.size,
            participants: Array.from(this.participants.values()).map(p => p.username),
            currentTurn: currentP ? currentP.username : (this.state === ROOM_STATE.WAITING ? '等待中...' : null),
            lastIdiom: this.lastIdiom,
            lastIdiomPlayer: this.lastIdiomPlayer,
            assemblyTimeLeft: Math.max(0, Math.ceil((this.assemblyEndTime - Date.now()) / 1000)),
            currentChallenge: this.currentChallenge ? {
                ...this.currentChallenge,
                votes: Array.from(this.currentChallenge.votes.entries())
            } : null
        };
    }

    start(io) {
        if (this.participants.size < this.settings.minPlayers) return false;

        if (this.timer) clearTimeout(this.timer);
        this.state = ROOM_STATE.PLAYING;
        this.playersList = Array.from(this.participants.keys()).sort(() => Math.random() - 0.5);
        this.currentTurnIndex = 0;
        this.lastIdiom = '';

        this.broadcast(io, 'idiom_game_started', {
            players: Array.from(this.participants.values()).map(p => p.username)
        });
        this.startTurnTimer(io);
        return true;
    }

    startTurnTimer(io) {
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            const currentUuid = this.playersList[this.currentTurnIndex];
            const p = this.participants.get(currentUuid);
            if (p) {
                const expires = new Date(Date.now() + this.settings.muteDuration * 60000).toISOString();
                database.muteUser(currentUuid, expires, 'system');
                this.broadcast(io, 'idiom_game_penalty', {
                    username: p.username,
                    reason: '响应超时',
                    muteDuration: this.settings.muteDuration
                });

                broadcastUserRoles(io);
                broadcastUserList(io);
                broadcastOnlineUsers(io);

                this.handlePlayerElimination(io, currentUuid);
            }
        }, this.settings.turnTime * 1000);
    }

    handlePlayerElimination(io, uuid) {
        this.participants.delete(uuid);
        this.playersList = this.playersList.filter(id => id !== uuid);

        if (this.participants.size < 2 && this.state === ROOM_STATE.PLAYING) {
            this.terminateDueToLowPlayers(io);
        } else {
            if (this.currentTurnIndex >= this.playersList.length) {
                this.currentTurnIndex = 0;
            }
            this.startTurnTimer(io);
            this.broadcast(io, 'idiom_game_state', this.getStateUpdate());
        }
    }

    terminateDueToLowPlayers(io) {
        this.state = ROOM_STATE.FINISHED;
        if (this.timer) clearTimeout(this.timer);

        this.broadcast(io, 'idiom_game_cancelled', {
            message: '由于人数不足，对局已自动终止',
            reason: 'low_players'
        });

        this.cleanup(io);
    }

    submitIdiom(io, socket, idiom) {
        const currentUuid = this.playersList[this.currentTurnIndex];
        if (socket.userData.uuid !== currentUuid) return;

        const chineseRegex = /^[\u4e00-\u9fa5]{4}$/;
        if (!chineseRegex.test(idiom)) return socket.emit('error', { message: '请输入四字成语' });

        if (this.lastIdiom) {
            const lastChar = this.lastIdiom.slice(-1);
            if (lastChar !== idiom.charAt(0)) {
                return socket.emit('error', { message: `首尾不匹配！应以「${lastChar}」开头` });
            }
        }

        this.lastIdiom = idiom;
        this.lastIdiomPlayer = socket.userData.username;
        this.broadcast(io, 'idiom_game_correct', {
            username: socket.userData.username,
            idiom: idiom
        });

        this.currentTurnIndex = (this.currentTurnIndex + 1) % this.playersList.length;
        this.startTurnTimer(io);
        this.broadcast(io, 'idiom_game_state', this.getStateUpdate());
    }

    initiateChallenge(io, uuid, username) {
        logger.info(`Challenging idiom: ${this.lastIdiom} by ${username} in room ${this.id}`, 'GAME');
        if (this.state !== ROOM_STATE.PLAYING || this.currentChallenge || !this.lastIdiom) {
            logger.warn(`Challenge rejected: state=${this.state}, currentChallenge=${!!this.currentChallenge}, lastIdiom=${this.lastIdiom}`, 'GAME');
            return;
        }

        this.currentChallenge = {
            challengerUuid: uuid,
            challengerName: username,
            targetIdiom: this.lastIdiom,
            targetPlayer: this.lastIdiomPlayer,
            votes: new Map(), // uuid -> bool
            endTime: Date.now() + 15000
        };

        this.broadcast(io, 'idiom_game_challenge_started', {
            challenger: username,
            idiom: this.lastIdiom,
            target: this.lastIdiomPlayer
        });

        this.broadcast(io, 'idiom_game_state', this.getStateUpdate());

        setTimeout(() => this.resolveChallenge(io), 15000);
    }

    handleVote(io, uuid, agree) {
        if (!this.currentChallenge) return;
        this.currentChallenge.votes.set(uuid, agree);
        this.broadcast(io, 'idiom_game_state', this.getStateUpdate());
    }

    resolveChallenge(io) {
        if (!this.currentChallenge) return;

        let agreeCount = 0;
        let disagreeCount = 0;
        for (const agree of this.currentChallenge.votes.values()) {
            if (agree) agreeCount++;
            else disagreeCount++;
        }

        const isInvalid = agreeCount >= disagreeCount;
        const resultMsg = isInvalid
            ? `⚠️ 质疑成立！「${this.currentChallenge.targetIdiom}」被判定为无效。`
            : `✅ 质疑失败！「${this.currentChallenge.targetIdiom}」被判定为有效。`;

        this.broadcast(io, 'idiom_game_challenge_ended', {
            isInvalid,
            message: resultMsg
        });

        if (isInvalid) {
            this.lastIdiom = '';
            this.lastIdiomPlayer = null;
        }

        this.currentChallenge = null;
        this.broadcast(io, 'idiom_game_state', this.getStateUpdate());
    }

    end(io) {
        if (this.timer) clearTimeout(this.timer);
        const winnerUuid = this.playersList[0];
        const winner = this.participants.get(winnerUuid);

        this.broadcast(io, 'idiom_game_ended', {
            winner: winner ? winner.username : '无'
        });

        this.state = ROOM_STATE.FINISHED;
        this.cleanup(io);
    }

    cleanup(io) {
        if (this.timer) clearTimeout(this.timer);
        database.unmuteAllSystemMutedUsers();
        broadcastUserList(io);
        broadcastUserRoles(io);
        broadcastOnlineUsers(io);
        logger.success(`Room ${this.id} session cleaned up`, 'GAME');
    }
}

class RoomManager {
    constructor() {
        this.rooms = new Map(); // roomId -> GameRoom
    }

    createRoom(creator, settings) {
        const roomId = Math.random().toString(36).substr(2, 6).toUpperCase();
        const room = new GameRoom(roomId, creator, settings);
        this.rooms.set(roomId, room);
        logger.info(`Room created: ${roomId} by ${creator.username}`, 'GAME');
        return room;
    }

    getRoom(roomId) {
        return this.rooms.get(roomId);
    }

    removeRoom(roomId) {
        const room = this.rooms.get(roomId);
        if (room && room.timer) clearTimeout(room.timer);
        this.rooms.delete(roomId);
        logger.info(`Room removed: ${roomId}`, 'GAME');
    }

    getAllRooms() {
        return Array.from(this.rooms.values()).map(r => ({
            id: r.id,
            creatorName: r.creatorName,
            playerCount: r.participants.size,
            maxPlayers: r.settings.maxPlayers,
            state: r.state
        }));
    }

    findRoomByUser(uuid) {
        for (const room of this.rooms.values()) {
            if (room.participants.has(uuid)) return room;
        }
        return null;
    }
}

export const roomManager = new RoomManager();

export function idiomGameHandlers(io, socket) {
    // 1. 获取所有房间列表
    socket.on('game_request_rooms', () => {
        socket.emit('game_rooms_list', roomManager.getAllRooms());
    });

    // 2. 创建房间
    socket.on('game_create_room', (settings) => {
        if (!socket.userData) return;
        const existing = roomManager.findRoomByUser(socket.userData.uuid);
        if (existing) return socket.emit('error', { message: '你已在其他房间中' });

        const room = roomManager.createRoom(socket.userData, settings);
        room.addParticipant(socket.userData.uuid, socket.userData.username, socket.id);

        socket.join(`room_${room.id}`);
        socket.emit('game_room_created', room.id);

        sendSystemMessage(io, `📢 ${socket.userData.username} 开启了成语接龙战局！战火已燃，速速集结！`);

        io.emit('game_rooms_list', roomManager.getAllRooms());
        room.broadcast(io, 'idiom_game_state', room.getStateUpdate());
    });

    // 3. 加入房间
    socket.on('game_join_room', (roomId) => {
        if (!socket.userData) return;
        const room = roomManager.getRoom(roomId);
        if (!room) return socket.emit('error', { message: '房间不存在' });

        if (room.state !== ROOM_STATE.WAITING) return socket.emit('error', { message: '游戏已在进行中' });
        if (room.participants.size >= room.settings.maxPlayers) return socket.emit('error', { message: '房间已满' });

        const success = room.addParticipant(socket.userData.uuid, socket.userData.username, socket.id);
        if (success) {
            socket.join(`room_${room.id}`);
            socket.emit('game_join_success', room.id);
            io.emit('game_rooms_list', roomManager.getAllRooms());
            room.broadcast(io, 'idiom_game_state', room.getStateUpdate());
            sendSystemMessage(io, `${socket.userData.username} 加入了房间`, room.id);
        }
    });

    // 4. 离开房间
    socket.on('game_leave_room', () => {
        if (!socket.userData) return;
        const room = roomManager.findRoomByUser(socket.userData.uuid);
        if (!room) return;

        room.removeParticipant(socket.userData.uuid);
        socket.leave(`room_${room.id}`);

        if (room.participants.size === 0) {
            roomManager.removeRoom(room.id);
        } else {
            if (socket.userData.uuid === room.creatorUuid) {
                room.broadcast(io, 'idiom_game_cancelled', { message: '房主已离开，房间已关闭' });
                roomManager.removeRoom(room.id);
            } else if (room.state === 'PLAYING' && room.participants.size < 2) {
                room.terminateDueToLowPlayers(io);
            } else {
                room.broadcast(io, 'idiom_game_state', room.getStateUpdate());
            }
        }
        io.emit('game_rooms_list', roomManager.getAllRooms());
    });

    // 5. 提交成语
    socket.on('idiom_game_submit', ({ idiom }) => {
        if (!socket.userData) return;
        const room = roomManager.findRoomByUser(socket.userData.uuid);
        if (room) room.submitIdiom(io, socket, idiom);
    });

    // 6. 质疑与投票
    socket.on('idiom_game_challenge', () => {
        if (!socket.userData) return;
        logger.info(`Received challenge request from ${socket.userData.username}`, 'GAME');
        const room = roomManager.findRoomByUser(socket.userData.uuid);
        if (room) room.initiateChallenge(io, socket.userData.uuid, socket.userData.username);
    });

    socket.on('idiom_game_vote', ({ agree }) => {
        if (!socket.userData) return;
        const room = roomManager.findRoomByUser(socket.userData.uuid);
        if (room) room.handleVote(io, socket.userData.uuid, agree);
    });

    // 7. 开始游戏
    socket.on('game_start_request', () => {
        if (!socket.userData) return;
        const room = roomManager.findRoomByUser(socket.userData.uuid);
        if (room && room.creatorUuid === socket.userData.uuid) {
            room.start(io);
            io.emit('game_rooms_list', roomManager.getAllRooms());
            room.broadcast(io, 'idiom_game_state', room.getStateUpdate());
        }
    });
}
