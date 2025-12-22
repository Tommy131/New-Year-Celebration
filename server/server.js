import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { networkInterfaces } from 'os';
import 'dotenv/config';
import { database } from './src/database.js';
import { profanityFilter } from './src/profanity.js';

const app = express();
const server = createServer(app);

// 获取本机 IP 地址
function getLocalIPAddress() {
  const nets = networkInterfaces();
  const results = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      const familyV4Value = typeof net.family === 'string' ? 'IPv4' : 4;
      if (net.family === familyV4Value && !net.internal) {
        results.push(net.address);
      }
    }
  }
  return results;
}

// Initialize Root Admin
const ROOT_ADMIN_USERNAME = process.env.ROOT_ADMIN_USERNAME || 'admin';
const ROOT_ADMIN_EMAIL = process.env.ROOT_ADMIN_EMAIL || 'admin@example.com';
const ROOT_ADMIN_PASSWORD = process.env.ROOT_ADMIN_PASSWORD || 'admin123';

database.initRootAdmin(ROOT_ADMIN_USERNAME, ROOT_ADMIN_EMAIL, ROOT_ADMIN_PASSWORD);

// Load dynamic profanity words
database.getProfanityList().forEach(word => profanityFilter.addWord(word));

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  ...getLocalIPAddress().map(ip => `http://${ip}:5173`),
  ...getLocalIPAddress().map(ip => `http://${ip}:3000`),
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('不允许的来源'));
    }
  },
  credentials: true
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        return callback(null, true);
    },
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

const activeSessions = new Map();
const socketUserMap = new Map();

// --- Idiom Solitaire Game State ---
const GAME_STATE = {
    IDLE: 'IDLE',
    INVITING: 'INVITING',
    PLAYING: 'PLAYING'
};

let gameData = {
    state: GAME_STATE.IDLE,
    initiator: null,
    participants: new Map(), // uuid -> { username, socketId }
    minPlayers: parseInt(database.getSetting('game_min_players', '10')),
    muteDuration: parseInt(database.getSetting('game_mute_duration', '5')), // mins
    turnTime: parseInt(database.getSetting('game_turn_time', '30')), // seconds
    assemblyTimeout: parseInt(database.getSetting('game_assembly_timeout', '60')), // seconds
    currentTurnIndex: -1,
    playersList: [], // Array of UUIDs
    lastIdiom: '',
    lastIdiomPlayer: null,
    timer: null,
    timer: null,
    votes: new Map(), // challenger -> Set of voters
    systemMuteCounts: new Map() // uuid -> count
};

const broadcastGameState = () => {
    const currentParticipant = gameData.playersList[gameData.currentTurnIndex] ? gameData.participants.get(gameData.playersList[gameData.currentTurnIndex]) : null;
    io.emit('idiom_game_state', {
        state: gameData.state,
        playerCount: gameData.participants.size,
        minPlayers: gameData.minPlayers,
        currentTurn: currentParticipant ? currentParticipant.username : (gameData.state === GAME_STATE.INVITING ? '组队中...' : null),
        lastIdiom: gameData.lastIdiom,
        lastIdiomPlayer: gameData.lastIdiomPlayer,
        turnTime: gameData.turnTime,
        assemblyTimeout: gameData.assemblyTimeout,
        assemblyTimeout: gameData.assemblyTimeout,
        activeParticipants: Array.from(gameData.participants.keys()), // Keep UUIDs just in case
        activeParticipantUsernames: Array.from(gameData.participants.values()).map(p => p.username), // Send USERNAMEs for easy client match
        currentChallenge: gameData.currentChallenge || null // Send current challenge info if any
    });
};

const sendSystemMessage = (text) => {
    io.emit('new_message', {
        id: 'system-' + Date.now(),
        user: '游戏系统',
        text: text,
        color: '#FF4785',
        timezone: 'SYSTEM',
        time: new Date().toISOString(),
        user_uuid: 'system',
        role: 'admin'
    });
};
// ----------------------------------

const broadcastOnlineUsers = () => {
    const onlineUuids = Array.from(activeSessions.keys());
    const allUsers = database.getAllUsers();
    const onlineUsers = allUsers.filter(u => onlineUuids.includes(u.uuid));

    Array.from(io.sockets.sockets.values()).forEach(socket => {
        if (socket.userData) {
            let filtered;
            if (socket.userData.role === 'root') {
                filtered = onlineUsers.map(u => ({
                    username: u.username,
                    ip: u.ip,
                    email: u.email,
                    role: u.role,
                    uuid: u.uuid
                }));
            } else if (socket.userData.role === 'admin') {
                filtered = onlineUsers.map(u => ({
                    username: u.username,
                    ip: u.ip,
                    role: u.role
                }));
            } else {
                filtered = onlineUsers.map(u => ({
                    username: u.username,
                    role: u.role
                }));
            }
            socket.emit('online_users_list', filtered);
        }
    });
};

const broadcastUserList = () => {
    const list = database.getAllUsers();
    Array.from(io.sockets.sockets.values()).forEach(socket => {
        if (socket.userData && (socket.userData.role === 'admin' || socket.userData.role === 'root')) {
            const filteredList = list.map(u => {
                const { ip, ...rest } = u;
                return socket.userData.role === 'root' ? u : rest;
            });
            socket.emit('admin_user_list', filteredList);
        }
    });
};

// 🆕 获取所有用户的权限映射
const getAllUserRoles = () => {
    const users = database.getAllUsers();
    const rolesMap = {};
    users.forEach(user => {
        if (user.uuid) {
            rolesMap[user.uuid] = {
                role: user.role,
                is_muted: !!user.is_muted,
                is_banned: !!user.is_banned,
                username: user.username
            };
        }
    });
    return rolesMap;
};

// 🆕 广播权限映射给所有在线用户
const broadcastUserRoles = () => {
    const rolesMap = getAllUserRoles();
    console.log('📋 广播权限映射给所有用户:', rolesMap);
    io.emit('user_roles_list', { roles: rolesMap });
};

io.on('connection', (socket) => {
  const clientIP = socket.handshake.address;

  const onlineCount = io.engine.clientsCount;
  io.emit('online_count', onlineCount);

  console.log(`🔌 新连接: ${socket.id} from ${clientIP}`);

  // Initial load
  try {
    const recentMessages = database.getRecentMessages();
    const recentWishes = database.getRecentWishes();
    socket.emit('initial_messages', recentMessages.map(m => ({ ...m, user: m.username, time: m.created_at })));
    socket.emit('initial_wishes', recentWishes.map(w => ({ ...w, user: w.username, time: w.created_at })));
  } catch (err) {
    console.error('Initial data load error:', err);
  }

  // Handle Login or Auto-login
  socket.on('login', ({ identifier, password }) => {
    if (!identifier || !password) return socket.emit('login_error', { message: '请输入信息' });

    try {
        const user = database.verifyUser(identifier, password);
        if (!user) return socket.emit('login_error', { message: '账号或密码错误' });

        if (user.is_banned) {
            const now = new Date();
            if (user.ban_expires && new Date(user.ban_expires) < now) {
                database.unbanUser(user.uuid);
            } else {
                const fullUser = database.getUserWithBanInfo(user.uuid);
                return socket.emit('login_error', {
                    message: '您已被封禁',
                    reason: fullUser.ban_reason || '未注明',
                    banner: fullUser.banned_by_name || '系统',
                    expires: fullUser.ban_expires,
                    is_ban_error: true
                });
            }
        }

        database.updateUserLogin(user.uuid, clientIP);

        if (activeSessions.has(user.uuid)) {
            const oldId = activeSessions.get(user.uuid);
            if (oldId !== socket.id) io.to(oldId).emit('force_disconnect', { message: '已在别处登录' });
        }

        activeSessions.set(user.uuid, socket.id);
        socketUserMap.set(socket.id, user.uuid);

    // Resume game session if applicable
    if (gameData.participants.has(user.uuid)) {
        gameData.participants.set(user.uuid, { username: user.username, socketId: socket.id }); // Update socketId
    }

    // Broadcast user online status
        socket.userData = user;

        socket.emit('login_success', {
            uuid: user.uuid,
            username: user.username,
            email: user.email,
            role: user.role
        });

        // 🆕 登录成功后立即发送完整的权限映射
        socket.emit('user_roles_list', { roles: getAllUserRoles() });

        if (user.role === 'admin' || user.role === 'root') {
            socket.emit('admin_profanity_list', database.getProfanityList());
            broadcastUserList();
        }

        broadcastOnlineUsers();

        // 广播用户上线事件（包含权限信息）
        io.emit('user_online', {
            userUuid: user.uuid,
            username: user.username,
            role: user.role,
            timestamp: new Date().toISOString()
        });

        // Sync game state specifically for this user to restore UI if they are reconnecting
        if (gameData.state !== GAME_STATE.IDLE) {
            const currentParticipant = gameData.playersList[gameData.currentTurnIndex] ? gameData.participants.get(gameData.playersList[gameData.currentTurnIndex]) : null;
            socket.emit('idiom_game_state', {
                state: gameData.state,
                playerCount: gameData.participants.size,
                minPlayers: gameData.minPlayers,
                currentTurn: currentParticipant ? currentParticipant.username : (gameData.state === GAME_STATE.INVITING ? '组队中...' : null),
                lastIdiom: gameData.lastIdiom,
                lastIdiomPlayer: gameData.lastIdiomPlayer,
                turnTime: gameData.turnTime,
                assemblyTimeout: gameData.assemblyTimeout,
                activeParticipants: Array.from(gameData.participants.keys()),
                currentChallenge: gameData.currentChallenge || null
            });

            // If in INVITING state, ensure they see the invitation explicitly if they missed the broadcast?
            // game_state handles the UI for "Current Turn" etc if PLAYING.
            // If INVITING, the client needs `invitation` state.
            // idiom_game_state sets `gameState`, but useGame also has `invitation` state managed by `idiom_game_invite`.
            if (gameData.state === GAME_STATE.INVITING) {
                socket.emit('idiom_game_invite', {
                    initiator: gameData.initiator ? (gameData.participants.get(gameData.initiator)?.username || 'Unknown') : 'System',
                    minPlayers: gameData.minPlayers
                });
            }
        }

        console.log(`✅ 用户登录: ${user.username} (${user.role})`);
    } catch (e) {
        console.error('登录异常:', e);
        socket.emit('login_error', { message: '登录异常' });
    }
  });

  // Handle Registration
  socket.on('register', ({ username, email, password }) => {
      if (!username || !email || !password) return socket.emit('login_error', { message: '请完整填写注册信息' });

      if (profanityFilter.containsProfanity(username)) return socket.emit('login_error', { message: '昵称包含不当词汇' });

      try {
          if (database.findUserByUsername(username)) return socket.emit('login_error', { message: '该昵称已被使用' });
          if (database.findUserByEmail(email)) return socket.emit('login_error', { message: '该邮箱已被注册' });

          const user = database.createUser(username, email, password, clientIP);
          activeSessions.set(user.uuid, socket.id);
          socketUserMap.set(socket.id, user.uuid);
          socket.userData = user;

          socket.emit('login_success', {
              uuid: user.uuid,
              username: user.username,
              email: user.email,
              role: user.role
          });

          // 🆕 注册成功后发送权限映射
          socket.emit('user_roles_list', { roles: getAllUserRoles() });

          broadcastUserList();
          broadcastOnlineUsers();

          // 🆕 广播新用户上线
          io.emit('user_online', {
              userUuid: user.uuid,
              username: user.username,
              role: user.role,
              timestamp: new Date().toISOString()
          });

          console.log(`✅ 新用户注册: ${user.username}`);
      } catch (e) {
          console.error('注册失败:', e);
          socket.emit('login_error', { message: '注册失败，请稍后再试' });
      }
  });

  // 🆕 客户端请求权限列表
  socket.on('request_user_roles', () => {
      const rolesMap = getAllUserRoles();
      socket.emit('user_roles_list', { roles: rolesMap });
      console.log(`📋 发送权限列表给: ${socket.userData?.username || socket.id}`);
  });

  socket.on('send_message', (payload) => {
    if (!socket.userData) return;
    const { text, color, timezone } = payload;
    const user = database.getUserByUuid(socket.userData.uuid);
    if (user.is_banned) {
        socket.emit('force_disconnect', { message: '你已被封禁' });
        return socket.disconnect();
    }

    if (user.is_muted) {
        const now = new Date();
        if (user.mute_expires && new Date(user.mute_expires) > now) {
            return socket.emit('error', { message: `你已被禁言，剩余时间: ${Math.ceil((new Date(user.mute_expires) - now) / 60000)} 分钟` });
        } else {
            database.unmuteUser(user.uuid);
            broadcastUserList();
            broadcastUserRoles();
            broadcastOnlineUsers();
        }
    }

    // --- 在接龙期间禁言非参与者 ---
    if (gameData.state === GAME_STATE.PLAYING) {
        const isParticipant = gameData.participants.has(user.uuid);
        const isTurn = gameData.playersList[gameData.currentTurnIndex] === user.uuid;

        if (!isParticipant && user.role !== 'root' && user.role !== 'admin') {
            return socket.emit('error', { message: '接龙进行中，非参与者暂时禁言' });
        }
    }

    const cleanText = profanityFilter.filter(text);
    try {
      const msg = database.createMessage(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');
      io.emit('new_message', {
        id: msg.id,
        user: msg.username,
        text: msg.text,
        color: msg.color,
        timezone: msg.timezone,
        time: msg.created_at,
        user_uuid: user.uuid,
        role: user.role
      });
    } catch (err) {
      console.error('发送消息失败:', err);
    }
  });

  socket.on('send_wish', (payload) => {
    if (!socket.userData) return;
    const { text, color, timezone } = payload;
    const user = database.getUserByUuid(socket.userData.uuid);
    if (user.is_banned) return socket.disconnect();

    try {
      if (!database.hasUserWished(user.uuid)) {
        const cleanText = profanityFilter.filter(text);
        const wish = database.createWish(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');
        io.emit('new_wish', {
          id: wish.id,
          user: wish.username,
          text: wish.text,
          color: wish.color,
          timezone: wish.timezone,
          time: wish.created_at,
          user_uuid: user.uuid,
          role: user.role
        });
      } else {
        socket.emit('wish_error', { message: '仅能许愿一次' });
      }
    } catch (err) {
      console.error('发送愿望失败:', err);
    }
  });

  socket.on('admin_manage_profanity', ({ action, word }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;
    if (action === 'add') {
        database.addProfanity(word);
        profanityFilter.addWord(word);
    } else {
        database.removeProfanity(word);
        profanityFilter.removeWord(word);
    }
    const newList = database.getProfanityList();
    Array.from(io.sockets.sockets.values()).forEach(s => {
        if (s.userData && (s.userData.role === 'admin' || s.userData.role === 'root')) s.emit('admin_profanity_list', newList);
    });
  });

  socket.on('admin_ban_user', ({ targetUuid, reason, durationHours }) => {
    const user = socket.userData;
    if (!user || (user.role !== 'admin' && user.role !== 'root')) return;

    if (user.uuid === targetUuid) return socket.emit('error', { message: '不能封禁你自己' });

    const target = database.getUserByUuid(targetUuid);
    if (!target) return;
    if (target.role === 'root') return socket.emit('error', { message: '无法封禁顶级管理员' });
    if (target.role === 'admin' && user.role !== 'root') return socket.emit('error', { message: '普通管理无法封禁其他管理' });

    const expires = durationHours ? new Date(Date.now() + durationHours * 3600000).toISOString() : null;
    database.banUser(targetUuid, reason, user.uuid, expires);

    const targetSocketId = activeSessions.get(targetUuid);
    if (targetSocketId) {
        io.to(targetSocketId).emit('force_disconnect', {
            message: '您已被封禁',
            reason: reason,
            banner: user.username,
            expires: expires,
            at: new Date().toISOString()
        });

        // Delay disconnect to ensure client receives the message and can show the modal
        setTimeout(() => {
            io.sockets.sockets.get(targetSocketId)?.disconnect();
        }, 2000);
    }
    broadcastUserList();
  });

  socket.on('admin_unban_user', ({ targetUuid }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;
    database.unbanUser(targetUuid);
    broadcastUserList();
    broadcastUserRoles();
  });

  socket.on('admin_mute_user', ({ targetUuid, durationMins }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;

    const target = database.getUserByUuid(targetUuid);
    if (!target) return;
    if (target.role === 'root') return socket.emit('error', { message: '无法禁言顶级管理员' });

    const expires = new Date(Date.now() + durationMins * 60000).toISOString();
    database.muteUser(targetUuid, expires, socket.userData.uuid);

    broadcastUserList();
    broadcastUserRoles();
    broadcastOnlineUsers();
    socket.emit('success', { message: '用户已成功禁言' });
  });

  socket.on('admin_unmute_user', ({ targetUuid }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;
    database.unmuteUser(targetUuid);
    broadcastUserList();
    broadcastUserRoles();
    broadcastOnlineUsers();
    socket.emit('success', { message: '用户已恢复言论自由' });
  });

  socket.on('admin_assign_role', ({ targetUuid, role }) => {
    const user = socket.userData;
    if (!user || user.role !== 'root') {
        return socket.emit('error', { message: '权限不足' });
    }

    if (targetUuid === user.uuid) {
        return socket.emit('error', { message: '不能修改自己的角色' });
    }

    try {
        // 获取目标用户信息
        const targetUser = database.getUserByUuid(targetUuid);
        if (!targetUser) {
            return socket.emit('error', { message: '用户不存在' });
        }

        const oldRole = targetUser.role;

        // 更新数据库中的角色
        database.updateUserRole(targetUuid, role);

        console.log(`🔄 权限变更: ${targetUser.username} (${targetUuid}) ${oldRole} -> ${role}`);

        // 1️⃣ 通知被修改权限的用户本人
        const targetSocketId = activeSessions.get(targetUuid);
        if (targetSocketId) {
            io.to(targetSocketId).emit('role_updated', {
                role,
                userUuid: targetUuid
            });

            // 更新该 socket 的 userData
            const targetSocket = io.sockets.sockets.get(targetSocketId);
            if (targetSocket?.userData) {
                targetSocket.userData.role = role;
            }

            console.log(`📤 已通知目标用户: ${targetUser.username}`);
        }

        // 2️⃣ 🔥 广播给所有在线用户（关键！）
        io.emit('user_role_changed', {
            userUuid: targetUuid,
            username: targetUser.username,
            oldRole: oldRole,
            newRole: role,
            changedBy: user.uuid,
            changedByUsername: user.username,
            timestamp: new Date().toISOString()
        });

        console.log(`🌐 已广播权限变更给所有 ${io.engine.clientsCount} 个客户端`);

        // 3️⃣ 刷新管理面板的用户列表
        broadcastUserList();

        // 4️⃣ 广播更新后的权限映射
        broadcastUserRoles();

        // 🆕 刷新在线用户列表（权限可能改变展示信息）
        broadcastOnlineUsers();

        // 5️⃣ 确认操作成功
        socket.emit('success', {
            message: `成功将 ${targetUser.username} 设置为 ${role}`
        });

    } catch (error) {
        console.error('❌ 权限变更失败:', error);
        socket.emit('error', { message: '权限变更失败' });
    }
  });

  socket.on('disconnect', () => {
    const uuid = socketUserMap.get(socket.id);
    const userData = socket.userData;

    if (uuid && activeSessions.get(uuid) === socket.id) {
        activeSessions.delete(uuid);

        // 🆕 广播用户下线事件
        if (userData) {
            io.emit('user_offline', {
                userUuid: uuid,
                username: userData.username,
                timestamp: new Date().toISOString()
            });
            console.log(`👋 用户下线: ${userData.username}`);
        }
    }

    socketUserMap.delete(socket.id);
    io.emit('online_count', io.engine.clientsCount);
    broadcastOnlineUsers();

    // Remove from game if pending
    // Remove from game only if INVITING. If PLAYING, keep them to allow reconnect (refresh).
    // They will be eliminated if they time out on their turn anyway.
    if (gameData.state === GAME_STATE.INVITING) {
        const uuid = socketUserMap.get(socket.id);
        if (uuid && gameData.participants.has(uuid)) {
            gameData.participants.delete(uuid);
            broadcastGameState();
        }
    }
    // Note: In PLAYING state, we DO NOT remove them.
    // They stick around. If it's their turn and they are gone, the timer will handle it.
  });

  // --- Idiom Game Handlers ---
  socket.on('idiom_game_initiate', () => {
    if (!socket.userData) return;
    if (gameData.state !== GAME_STATE.IDLE) return socket.emit('error', { message: '已有游戏正在进行中' });

    gameData.state = GAME_STATE.INVITING;
    gameData.initiator = socket.userData.uuid;
    gameData.participants.clear();
    gameData.participants.set(socket.userData.uuid, { username: socket.userData.username, socketId: socket.id });

    io.emit('idiom_game_invite', {
        initiator: socket.userData.username,
        minPlayers: gameData.minPlayers
    });
    sendSystemMessage(`📢 ${socket.userData.username} 发起了成语接龙，集结目标：${gameData.minPlayers}人！`);
    broadcastGameState();

    // 根据配置的秒数后如果没凑齐人则取消
    gameData.timer = setTimeout(() => {
        if (gameData.state === GAME_STATE.INVITING) {
            gameData.state = GAME_STATE.IDLE;
            io.emit('idiom_game_cancelled', { message: '人数不足，接龙已取消' });
            sendSystemMessage('⚠️ 接龙因集结人数不足已取消。');
            broadcastGameState();
        }
    }, gameData.assemblyTimeout * 1000);
  });

  socket.on('idiom_game_join', () => {
    if (!socket.userData || gameData.state !== GAME_STATE.INVITING) return;
    if (gameData.participants.has(socket.userData.uuid)) return;

    gameData.participants.set(socket.userData.uuid, { username: socket.userData.username, socketId: socket.id });
    sendSystemMessage(`👤 ${socket.userData.username} 加入了战局！(${gameData.participants.size}/${gameData.minPlayers})`);
    broadcastGameState();

    if (gameData.participants.size >= gameData.minPlayers) {
        startGame();
    }
  });

  const startGame = () => {
    if (gameData.timer) clearTimeout(gameData.timer);
    gameData.state = GAME_STATE.PLAYING;
    gameData.playersList = Array.from(gameData.participants.keys()).sort(() => Math.random() - 0.5);
    gameData.currentTurnIndex = 0;
    gameData.lastIdiom = '';

    io.emit('idiom_game_started', {
        players: Array.from(gameData.participants.values()).map(p => p.username)
    });
    sendSystemMessage('🎬 接龙正式开始！回合制生死战开启。');
    startTurnTimer();
    broadcastGameState();
  };

  const startTurnTimer = () => {
    if (gameData.timer) clearTimeout(gameData.timer);
    gameData.timer = setTimeout(() => {
        // Timeout penalty
        const currentUuid = gameData.playersList[gameData.currentTurnIndex];
        const participant = gameData.participants.get(currentUuid);
        if (participant) {
            const expires = new Date(Date.now() + gameData.muteDuration * 60000).toISOString();
            database.muteUser(currentUuid, expires, 'system');
            io.emit('idiom_game_penalty', {
                username: participant.username,
                reason: '响应超时',
                muteDuration: gameData.muteDuration
            });
            handlePlayerElimination(currentUuid);
        }
    }, gameData.turnTime * 1000);
  };

  const handlePlayerElimination = (uuid) => {
    gameData.participants.delete(uuid);
    gameData.playersList = gameData.playersList.filter(u => u !== uuid);

    if (gameData.participants.size < 2) {
        endGame();
    } else {
        if (gameData.currentTurnIndex >= gameData.playersList.length) {
            gameData.currentTurnIndex = 0;
        }
        startTurnTimer();
        broadcastGameState();
    }
  };

  const endGame = () => {
    if (gameData.timer) clearTimeout(gameData.timer);
    const winnerUuid = gameData.playersList[0];
    const winner = gameData.participants.get(winnerUuid);

    io.emit('idiom_game_ended', {
        winner: winner ? winner.username : '无'
    });

    if (winner) {
        sendSystemMessage(`👑 战局结束！最终胜者是：${winner.username}！恭喜！`);
    }

    gameData.state = GAME_STATE.IDLE;
    gameData.participants.clear();
    gameData.playersList = [];
    gameData.lastIdiom = ''; // 彻底重置首发状态
    gameData.lastIdiomPlayer = null;
    gameData.systemMuteCounts.clear(); // 清除累计处罚计数

    // Game over: Lift all system-imposed mutes
    database.unmuteAllSystemMutedUsers();
    broadcastUserList(); // Update admin panel list
    broadcastUserRoles(); // Update client-side muted badges

    broadcastGameState();
  };

  socket.on('idiom_game_submit', ({ idiom }) => {
    if (!socket.userData || gameData.state !== GAME_STATE.PLAYING) return;
    const currentUuid = gameData.playersList[gameData.currentTurnIndex];
    if (socket.userData.uuid !== currentUuid) return;

    // 禁言检查
    const user = database.getUserByUuid(socket.userData.uuid);
    if (user.is_muted) {
        const now = new Date();
        if (user.mute_expires && new Date(user.mute_expires) > now) {
            return socket.emit('error', { message: '你已被禁言，无法提交成语' });
        }
    }

    // Simple validation
    const chineseRegex = /^[\u4e00-\u9fa5]{4}$/;
    if (!chineseRegex.test(idiom)) {
        return socket.emit('error', { message: '请输入四字成语' });
    }

    if (gameData.lastIdiom) {
        const lastChar = gameData.lastIdiom.slice(-1);
        const firstChar = idiom.charAt(0);
        if (lastChar !== firstChar) {
            return socket.emit('error', { message: `首尾不匹配！应以「${lastChar}」开头` });
        }
    }

    gameData.lastIdiom = idiom;
    gameData.lastIdiomPlayer = socket.userData.username;
    io.emit('idiom_game_correct', {
        username: socket.userData.username,
        idiom: idiom
    });

    nextTurn();
  });

  const nextTurn = () => {
    gameData.currentTurnIndex = (gameData.currentTurnIndex + 1) % gameData.playersList.length;
    startTurnTimer();
    broadcastGameState();
  };

  socket.on('idiom_game_challenge', () => {
    if (!socket.userData || gameData.state !== GAME_STATE.PLAYING) return;
    if (!gameData.lastIdiom) return;

    // Check if voter is a participant
    if (!gameData.participants.has(socket.userData.uuid)) return;

    const targetUuid = gameData.playersList[gameData.currentTurnIndex === 0 ? gameData.playersList.length - 1 : gameData.currentTurnIndex - 1];
    if (socket.userData.uuid === targetUuid) return socket.emit('error', { message: '不能挑战你自己提交的成语' });

    const target = gameData.participants.get(targetUuid);

    const challengeData = {
        challenger: socket.userData.username,
        target: target.username,
        idiom: gameData.lastIdiom
    };
    gameData.currentChallenge = challengeData; // Store globally for reconnection sync

    io.emit('idiom_game_challenge_started', challengeData);

    gameData.votes.clear();
    // 自动投一票赞成（发起者）
    gameData.votes.set(socket.userData.uuid, true);
    checkVotes();
  });

  socket.on('idiom_game_vote', ({ agree }) => {
    if (!socket.userData || gameData.state !== GAME_STATE.PLAYING) return;
    if (!gameData.participants.has(socket.userData.uuid)) return;

    // ⛔ 1. 禁止被质疑者投票
    const targetUuid = gameData.playersList[gameData.currentTurnIndex === 0 ? gameData.playersList.length - 1 : gameData.currentTurnIndex - 1];
    if (socket.userData.uuid === targetUuid) {
        return socket.emit('error', { message: '作为被质疑方，你无法参与本次投票' });
    }

    gameData.votes.set(socket.userData.uuid, agree);
    checkVotes();
  });

  const checkVotes = () => {
    const agreeCount = Array.from(gameData.votes.values()).filter(v => v).length;
    // 计算半数：总人数减去被质疑者（1人）的一半
    const eligibleVoters = gameData.participants.size - 1;
    const half = Math.floor(eligibleVoters / 2) + 1;

    if (agreeCount >= half) {
        // Challenge successful
        const targetUuid = gameData.playersList[gameData.currentTurnIndex === 0 ? gameData.playersList.length - 1 : gameData.currentTurnIndex - 1];
        const participant = gameData.participants.get(targetUuid);

        // ⛔ 2. 累加禁言次数并判断
        const currentCount = (gameData.systemMuteCounts.get(targetUuid) || 0) + 1;
        gameData.systemMuteCounts.set(targetUuid, currentCount);

        if (currentCount > 3) {
             // 超过3次，永久禁言直到游戏结束（设置为极大值），并踢出
             const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours (effectively until game end cleanup)
             database.muteUser(targetUuid, expires, 'system');

             io.emit('idiom_game_penalty', {
                username: participant.username,
                reason: `屡次违规（${currentCount}次），已被判定失败并踢出游戏！`,
                muteDuration: 999
            });
            sendSystemMessage(`🚫 玩家 ${participant.username} 因多次违规已被系统强制请离。`);
        } else {
             const expires = new Date(Date.now() + gameData.muteDuration * 60000).toISOString();
             database.muteUser(targetUuid, expires, 'system');

             io.emit('idiom_game_penalty', {
                username: participant.username,
                reason: `成语被质疑无效 (违规 ${currentCount}/3)`,
                muteDuration: gameData.muteDuration
            });
        }

        broadcastUserRoles(); // Update badges immediately
        broadcastUserList();  // Update admin management panel
        broadcastOnlineUsers(); // Update online users list


        handlePlayerElimination(targetUuid);
        gameData.votes.clear();
        gameData.currentChallenge = null; // Clear challenge state
        io.emit('idiom_game_challenge_ended', { success: true }); // Notify clients to close vote UI
    }
  };

  socket.on('admin_update_game_config', ({ minPlayers, muteDuration, turnTime, assemblyTimeout }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;

    if (minPlayers) {
        gameData.minPlayers = parseInt(minPlayers);
        database.setSetting('game_min_players', minPlayers);
    }
    if (muteDuration) {
        gameData.muteDuration = parseInt(muteDuration);
        database.setSetting('game_mute_duration', muteDuration);
    }
    if (turnTime) {
        gameData.turnTime = parseInt(turnTime);
        database.setSetting('game_turn_time', turnTime);
    }
    if (assemblyTimeout) {
        gameData.assemblyTimeout = parseInt(assemblyTimeout);
        database.setSetting('game_assembly_timeout', assemblyTimeout);
    }

    socket.emit('success', { message: '游戏配置已更新' });
    broadcastGameState();
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Local IP addresses:`);
  getLocalIPAddress().forEach(ip => {
    console.log(`   - http://${ip}:${PORT}`);
  });
});
