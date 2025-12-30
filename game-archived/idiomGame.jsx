import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, Swords, LogOut, Settings2, Users, Plus, Play, Info, ArrowLeft, Shield, Sliders, Timer, Zap, Send, MessageCircle } from 'lucide-react';
import { socketEventManager } from '../../../services/socketEventManager';
import { SOCKET_EVENTS } from '../../../utils/constants';
import { cn } from '../../../utils/classNames';

// --- Constants ---
const INITIAL_GAME_STATE = {
    state: 'IDLE',
    playerCount: 0,
    participants: [],
    currentTurn: null,
    lastIdiom: '',
    lastIdiomPlayer: null,
    assemblyTimeLeft: 0,
    currentChallenge: null,
    settings: {
        turnTime: 30,
        assemblyTimeout: 60,
        muteDuration: 5,
        maxPlayers: 10,
        minPlayers: 2
    }
};

// --- Hook ---
export const useGame = (isLoggedIn, onNotification) => {
    const [rooms, setRooms] = useState([]);
    const [currentRoomId, setCurrentRoomId] = useState(null);
    const [gameState, setGameState] = useState(INITIAL_GAME_STATE);
    const [winner, setWinner] = useState(null);
    const [challengeInfo, setChallengeInfo] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) return;

        const handlers = {
            'game_rooms_list': (roomList) => {
                setRooms(roomList);
            },
            'game_room_created': (roomId) => {
                setCurrentRoomId(roomId);
            },
            'game_join_success': (roomId) => {
                setCurrentRoomId(roomId);
            },
            'idiom_game_state': (state) => {
                setGameState(state);
            },
            'idiom_game_started': () => {
                setWinner(null);
                setChallengeInfo(null);
            },
            'idiom_game_ended': ({ winner }) => {
                setWinner(winner);
                setCurrentRoomId(null);
                setGameState(INITIAL_GAME_STATE);
            },
            'idiom_game_challenge_started': (info) => {
                setChallengeInfo(info);
            },
            'idiom_game_challenge_ended': () => {
                setChallengeInfo(null);
            },
            'idiom_game_cancelled': ({ message, reason }) => {
                if (onNotification) {
                    onNotification({
                        title: reason === 'low_players' ? '战局终止' : '房间已关闭',
                        message: message,
                        type: reason === 'low_players' ? 'warning' : 'info'
                    });
                }
                setCurrentRoomId(null);
                setGameState(INITIAL_GAME_STATE);
            }
        };

        socketEventManager.onMultiple(handlers, 'game');
        socketEventManager.emit('game_request_rooms');

        return () => socketEventManager.offNamespace('game');
    }, [isLoggedIn, onNotification]);

    const createRoom = useCallback((settings) => {
        socketEventManager.emit('game_create_room', settings);
    }, []);

    const joinRoom = useCallback((roomId) => {
        socketEventManager.emit('game_join_room', roomId);
    }, []);

    const leaveRoom = useCallback(() => {
        socketEventManager.emit('game_leave_room');
        setCurrentRoomId(null);
        setGameState(INITIAL_GAME_STATE);
    }, []);

    const startGame = useCallback(() => {
        socketEventManager.emit('game_start_request');
    }, []);

    const submitIdiom = useCallback((idiom) => {
        const text = idiom.trim();

        // 验证逻辑
        if (text.length !== 4) {
            onNotification?.({
                title: '输入错误',
                message: '请输入四字成语',
                type: 'error'
            });
            return false;
        }

        if (!/^[\u4e00-\u9fa5]{4}$/.test(text)) {
            onNotification?.({
                title: '输入错误',
                message: '请输入有效的中文成语',
                type: 'error'
            });
            return false;
        }

        if (gameState.lastIdiom) {
            const lastChar = gameState.lastIdiom.slice(-1);
            if (lastChar !== text.charAt(0)) {
                onNotification?.({
                    title: '不匹配',
                    message: `首尾不匹配！应以「${lastChar}」开头`,
                    type: 'error'
                });
                return false;
            }
        }

        socketEventManager.emit('idiom_game_submit', { idiom: text });
        return true;
    }, [gameState.lastIdiom, onNotification]);

    const challenge = useCallback(() => {
        socketEventManager.emit('idiom_game_challenge');
    }, []);

    const vote = useCallback((agree) => {
        socketEventManager.emit('idiom_game_vote', { agree });
    }, []);

    const clearWinner = useCallback(() => {
        setWinner(null);
        setGameState(INITIAL_GAME_STATE);
    }, []);

    return {
        rooms,
        currentRoomId,
        gameState,
        winner,
        challengeInfo,
        createRoom,
        joinRoom,
        leaveRoom,
        startGame,
        submitIdiom,
        challenge,
        vote,
        clearWinner
    };
};

// --- Components ---

const Arena = ({ gameState, timeLeft, isMyTurn }) => (
    <div className="w-full max-w-2xl mt-12 mb-12 flex flex-col items-center">
        <div className="w-full bg-white/5 border border-white/10 rounded-[3rem] p-12 text-center relative overflow-hidden group">
            <div
                className="absolute top-0 left-0 h-1 bg-pink-500/30 transition-all duration-1000"
                style={{ width: `${(timeLeft / gameState.settings.turnTime) * 100}%` }}
            />
            <div className="flex items-center justify-center gap-4 mb-8">
                <div className="px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black text-white/40 uppercase tracking-widest">
                    {gameState.lastIdiomPlayer || '等待开局'} {gameState.lastIdiomPlayer ? '发布' : ''}
                </div>
                <div className="px-4 py-1.5 bg-pink-500/20 rounded-full text-[10px] font-black text-pink-400 uppercase tracking-widest flex items-center gap-2">
                    <Timer className="w-3 h-3" /> {timeLeft}S 剩余
                </div>
            </div>
            <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 tracking-[0.2em] px-4">
                {gameState.lastIdiom || '—— —— —— ——'}
            </div>
        </div>
        {isMyTurn && (
            <div className="w-full mt-10 animate-in slide-in-from-bottom-5 duration-500 text-center">
                <p className="text-pink-400 font-black uppercase text-sm tracking-widest animate-pulse">
                    🔥 到你了！在聊天框输入你的接龙成语
                </p>
            </div>
        )}
    </div>
);

const RoomSidebar = ({ gameState, currentUser }) => (
    <div className="w-80 border-r border-white/10 flex flex-col bg-black/20">
        <div className="p-6 h-full flex flex-col">
            <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-widest mb-4">
                战局规则
            </div>
            <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                    { label: '每回合', val: gameState.settings.turnTime + 's' },
                    { label: '准备', val: gameState.settings.assemblyTimeout + 's' },
                    { label: '禁言惩罚', val: gameState.settings.muteDuration + 'm' },
                    { label: '当前人数', val: gameState.playerCount + '/' + gameState.settings.maxPlayers }
                ].map((s, i) => (
                    <div key={i} className="bg-white/5 p-3 rounded-2xl border border-white/5">
                        <div className="text-[9px] text-white/30 truncate">{s.label}</div>
                        <div className="text-sm font-black text-white">{s.val}</div>
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-widest mb-4">
                <User className="w-3 h-3" /> 参与者 ({gameState.playerCount})
            </div>
            <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 pr-2">
                {gameState.participants.map(name => (
                    <div
                        key={name}
                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${gameState.currentTurn === name
                            ? 'bg-pink-500/10 border-pink-500/50 text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.15)]'
                            : 'bg-white/5 border-white/5 text-white/60'
                            }`}
                    >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${gameState.currentTurn === name ? 'bg-pink-500 text-white animate-pulse' : 'bg-white/10'}`}>
                            {name.charAt(0)}
                        </div>
                        <span className="font-bold truncate text-sm">
                            {name} {name === currentUser ? '(我)' : ''}
                        </span>
                        {gameState.currentTurn === name && <Play className="ml-auto w-4 h-4 animate-bounce" />}
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const ChallengePanel = ({ challengeInfo, onVote }) => (
    <div className="w-full max-w-lg mt-8 p-6 bg-orange-500/10 border border-orange-500/30 rounded-3xl animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-orange-400" />
                <span className="text-orange-400 font-black uppercase tracking-tighter">真伪质疑中</span>
            </div>
            <div className="text-orange-400/60 text-xs font-bold">15s 投选时长</div>
        </div>
        <div className="bg-black/20 p-6 rounded-2xl border border-white/5 mb-6 text-center">
            <p className="text-white/40 text-xs mb-2">{challengeInfo.challenger} 对此成语表示怀疑：</p>
            <h4 className="text-4xl font-black text-white tracking-[0.2em]">{challengeInfo.idiom}</h4>
        </div>
        <div className="flex gap-4">
            <button
                onClick={() => onVote(true)}
                className="flex-1 py-4 bg-orange-500 hover:bg-orange-400 text-white font-black rounded-2xl transition-all shadow-lg shadow-orange-500/20"
            >
                确实是伪成语
            </button>
            <button
                onClick={() => onVote(false)}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white font-black rounded-2xl transition-all"
            >
                我看没问题
            </button>
        </div>
    </div>
);

const RoomChat = ({ messages, onSend, currentUser, gameState }) => {
    const isMyTurn = gameState?.currentTurn === currentUser;
    const isGamePlaying = gameState?.state === 'PLAYING';
    const canSend = !isGamePlaying || isMyTurn;
    const [text, setText] = useState('');
    const scrollRef = useRef(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (text.trim()) {
            onSend(text);
            setText('');
        }
    };

    return (
        <div className="w-80 border-l border-white/10 flex flex-col bg-black/20 backdrop-blur-md">
            <div className="p-4 border-b border-white/10 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-pink-500" />
                <span className="text-xs font-black text-white/60 uppercase tracking-widest">战局频道</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {messages.filter(m => m.roomId).map((msg, idx) => (
                    <div key={idx} className={cn("flex flex-col max-w-[90%]", msg.user === currentUser ? "ml-auto items-end" : "items-start")}>
                        <span className="text-[10px] text-white/30 mb-1 px-1">{msg.user}</span>
                        <div className={cn("px-3 py-2 rounded-2xl text-sm break-words", msg.user === currentUser ? "bg-pink-600 text-white rounded-tr-none" : "bg-white/10 text-white/80 rounded-tl-none")}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                <div ref={scrollRef} />
            </div>
            <form onSubmit={handleSend} className="p-4 border-t border-white/10 bg-black/40">
                <div className="relative">
                    <input
                        type="text"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        disabled={!canSend}
                        placeholder={canSend ? "输入消息..." : "观战中...请在您的回合发言"}
                        className={cn("w-full bg-white/5 border rounded-xl px-4 py-2.5 text-sm text-white focus:border-pink-500/50 outline-none transition-all pr-12", canSend ? "border-white/10" : "border-red-500/30 opacity-50 cursor-not-allowed")}
                    />
                    <button
                        type="submit"
                        disabled={!canSend || !text.trim()}
                        className={cn("absolute right-2 top-1.5 p-1.5 transition-colors", canSend ? "text-pink-500 hover:text-pink-400" : "text-white/10")}
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
                <p className="mt-2 text-[9px] text-white/20 text-center uppercase font-bold">房间内消息仅成员可见</p>
            </form>
        </div>
    );
};

export const GameLobby = ({ rooms, onJoin, onCreate, onBack }) => {
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [settings, setSettings] = useState({
        maxPlayers: 10,
        minPlayers: 2,
        turnTime: 30,
        muteDuration: 5,
        assemblyTimeout: 60
    });

    const handleCreate = (e) => {
        e.preventDefault();
        onCreate(settings);
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="w-full max-w-4xl bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl">
                <div className="p-8 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-pink-500/10 to-purple-500/10">
                    <div>
                        <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                            <Zap className="w-8 h-8 text-yellow-400" />
                            接龙竞技大厅
                        </h2>
                        <p className="text-white/50 text-sm mt-1">创建房间或加入他人的战局</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2 px-6 py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-pink-500/20">
                            <Plus className="w-5 h-5" /> 创建房间
                        </button>
                        <button onClick={onBack} className="p-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl border border-white/10 transition-all">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    {rooms.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-white/20">
                            <Users className="w-24 h-24 mb-4 opacity-10" />
                            <p className="text-xl font-bold italic">目前还没有激活的房间...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {rooms.map(room => (
                                <div key={room.id} className="group relative bg-white/5 border border-white/10 p-6 rounded-3xl hover:bg-white/10 transition-all transform hover:scale-[1.02] cursor-pointer" onClick={() => onJoin(room.id)}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest px-2 py-1 bg-pink-500/10 rounded-lg mb-2 block w-fit">ROOM #{room.id}</span>
                                            <h3 className="text-xl font-black text-white">{room.creatorName} 的房间</h3>
                                        </div>
                                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold ${room.state === 'WAITING' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                            {room.state === 'WAITING' ? '招兵买马' : '激战中'}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-white/60 text-sm">
                                        <div className="flex items-center gap-1.5">
                                            <Users className="w-4 h-4" /> <span>{room.playerCount}/{room.maxPlayers} 参与者</span>
                                        </div>
                                    </div>
                                    <div className="mt-6 flex items-center justify-between">
                                        <div className="flex -space-x-2">
                                            {[...Array(Math.min(room.playerCount, 5))].map((_, i) => (
                                                <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 border-2 border-[#1a1a1a] flex items-center justify-center text-[10px] text-white">
                                                    P{i + 1}
                                                </div>
                                            ))}
                                            {room.playerCount > 5 && <div className="ml-2 text-xs text-white/40 flex items-center">+{room.playerCount - 5}</div>}
                                        </div>
                                        <button className="px-4 py-2 bg-white/10 group-hover:bg-white/20 text-white text-xs font-black rounded-xl transition-all">加入战局</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="p-6 bg-white/[0.02] border-t border-white/5 flex items-center justify-center gap-8 text-white/40 text-xs font-bold uppercase tracking-widest">
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> {rooms.length} 活跃房间</span>
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> 全球实时同步</span>
                </div>
            </div>
            {showCreateForm && (
                <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in zoom-in-95 duration-200">
                    <form onSubmit={handleCreate} className="w-full max-w-md bg-[#111] border border-white/20 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
                        <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
                            <Sliders className="w-6 h-6 text-pink-500" />
                            自定义战局配置
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <label className="flex justify-between text-xs text-white/40 font-black uppercase mb-2">
                                    <span>最大参与人数</span> <span className="text-pink-400">{settings.maxPlayers}人</span>
                                </label>
                                <input type="range" min="2" max="20" value={settings.maxPlayers} onChange={e => setSettings({ ...settings, maxPlayers: e.target.value })} className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-pink-500 transition-all" />
                            </div>
                            <div>
                                <label className="flex justify-between text-xs text-white/40 font-black uppercase mb-2">
                                    <span>回合响应时限 (秒)</span> <span className="text-yellow-400">{settings.turnTime}s</span>
                                </label>
                                <input type="range" min="5" max="60" step="5" value={settings.turnTime} onChange={e => setSettings({ ...settings, turnTime: e.target.value })} className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-yellow-500 transition-all" />
                            </div>
                            <div>
                                <label className="flex justify-between text-xs text-white/40 font-black uppercase mb-2">
                                    <span>错误惩罚禁言 (分钟)</span> <span className="text-red-400">{settings.muteDuration}min</span>
                                </label>
                                <input type="range" min="1" max="60" value={settings.muteDuration} onChange={e => setSettings({ ...settings, muteDuration: e.target.value })} className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-red-500 transition-all" />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setShowCreateForm(false)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl border border-white/10 transition-all">返回</button>
                                <button type="submit" className="flex-[2] py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black rounded-2xl shadow-xl shadow-pink-500/20 hover:brightness-110 active:scale-95 transition-all">开启召集令</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export const IdiomGame = ({
    gameState,
    winner,
    challengeInfo,
    onLeave,
    onStart,
    onSubmit,
    onChallenge,
    onVote,
    currentUser,
    onCloseWinner,
    allMessages = [],
    onSendMessage
}) => {
    const isMyTurn = gameState.currentTurn === currentUser;
    const [timeLeft, setTimeLeft] = useState(gameState.settings?.turnTime || 30);
    const [assemblyTimeLeft, setAssemblyTimeLeft] = useState(gameState.assemblyTimeLeft || 0);

    useEffect(() => {
        if (gameState.state === 'PLAYING') {
            setTimeLeft(gameState.settings?.turnTime || 30);
            const timer = setInterval(() => setTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
            return () => clearInterval(timer);
        }
    }, [gameState.state, gameState.currentTurn, gameState.settings?.turnTime]);

    useEffect(() => {
        if (gameState.state === 'WAITING') {
            setAssemblyTimeLeft(gameState.assemblyTimeLeft);
            const timer = setInterval(() => setAssemblyTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
            return () => clearInterval(timer);
        }
    }, [gameState.state, gameState.assemblyTimeLeft]);

    if (winner) {
        return (
            <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 backdrop-blur-3xl animate-in fade-in duration-500">
                <div className="relative flex flex-col items-center p-12 text-center">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-yellow-500/20 blur-[120px] rounded-full animate-pulse-glow" />
                    <Trophy className="w-32 h-32 text-yellow-400 drop-shadow-[0_0_50px_rgba(251,191,36,0.8)] animate-bounce-slow" />
                    <h2 className="text-6xl font-black text-white mt-8 tracking-tighter uppercase">Ultimate Champion</h2>
                    <p className="text-3xl font-bold text-yellow-200 mt-4 drop-shadow-md">恭喜 {winner} 在成语对决中胜出！</p>
                    <button onClick={onCloseWinner} className="mt-12 px-12 py-5 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-2xl transition-all shadow-[0_20px_50px_rgba(234,179,8,0.3)] hover:scale-105">
                        关闭结算并返回
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] bg-[#050505]/95 backdrop-blur-3xl flex flex-col animate-in slide-in-from-bottom-10 duration-500 overflow-hidden">
            <div className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-black/40 backdrop-blur-md relative z-10">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-pink-500 animate-pulse shadow-[0_0_10px_rgba(236,72,153,0.5)]" />
                        <span className="text-xs font-black text-pink-500 uppercase tracking-widest px-3 py-1 bg-pink-500/10 rounded-lg">ROOM #{gameState.id}</span>
                    </div>
                    <div className="h-6 w-px bg-white/10" />
                    <h1 className="text-xl font-bold text-white/90 tracking-tight">
                        {gameState.creatorName} 的战局
                        <span className="ml-3 text-white/20 text-sm font-medium">/ {gameState.state === 'WAITING' ? '人员集结中' : '竞技中'}</span>
                    </h1>
                </div>
                <button onClick={onLeave} className="group flex items-center gap-3 px-6 py-2.5 bg-white/5 hover:bg-red-500/10 text-white/60 hover:text-red-400 rounded-2xl border border-white/10 hover:border-red-500/20 transition-all font-bold text-sm">
                    <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> 退出房间
                </button>
            </div>
            <div className="flex-1 flex overflow-hidden">
                <RoomSidebar gameState={gameState} currentUser={currentUser} />
                <div className="flex-1 flex flex-col items-center justify-center p-12 relative overflow-hidden bg-gradient-to-b from-transparent to-white/[0.02]">
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-pink-500/5 blur-[150px] rounded-full" />
                        <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>
                    {gameState.state === 'WAITING' ? (
                        <div className="w-full max-w-lg text-center animate-in zoom-in-95 duration-700 relative z-10">
                            <div className="relative inline-block mb-12">
                                <div className="absolute inset-0 bg-pink-500/20 blur-[80px] rounded-full animate-pulse" />
                                <Swords className="w-24 h-24 text-pink-500 relative" />
                            </div>
                            <h2 className="text-4xl font-black text-white mb-3 tracking-tighter">备战召集令</h2>
                            <p className="text-white/30 mb-12 font-medium">寻找志同道合的接龙高手。当前集结 ({gameState.playerCount}/{gameState.settings.minPlayers}+)</p>
                            <div className="flex items-center justify-center gap-12 mb-16">
                                <div className="text-center group">
                                    <div className="text-6xl font-black text-white mono mb-2 group-hover:text-pink-400 transition-colors">{assemblyTimeLeft}</div>
                                    <div className="text-[10px] text-white/20 uppercase font-black tracking-[0.2em]">距离截止 (秒)</div>
                                </div>
                            </div>
                            {currentUser === gameState.creatorName ? (
                                <button
                                    onClick={onStart}
                                    disabled={gameState.playerCount < gameState.settings.minPlayers}
                                    className="px-20 py-5 bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 text-white font-black rounded-[2rem] shadow-[0_20px_50px_rgba(236,72,153,0.3)] hover:shadow-[0_25px_60px_rgba(236,72,153,0.5)] transition-all transform hover:scale-105 active:scale-95 disabled:opacity-20 disabled:grayscale disabled:scale-100"
                                >
                                    立即开启竞技
                                </button>
                            ) : (
                                <div className="px-12 py-5 bg-white/5 border border-white/10 rounded-3xl text-white/30 font-bold italic animate-pulse flex items-center justify-center gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-pink-500/50" /> 等待房主打响发令枪...
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="w-full flex-1 flex flex-col items-center justify-center relative z-10">
                            <Arena gameState={gameState} timeLeft={timeLeft} isMyTurn={isMyTurn} />
                            <div className="w-full flex justify-center gap-6">
                                {gameState.lastIdiom && !challengeInfo && gameState.lastIdiomPlayer !== currentUser && (
                                    <button onClick={onChallenge} className="w-full max-w-sm flex items-center justify-center gap-4 py-5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-[2rem] font-black transition-all active:scale-95 shadow-xl hover:shadow-orange-500/10">
                                        <Settings2 className="w-6 h-6" /> 质疑当前成语
                                    </button>
                                )}
                            </div>
                            {challengeInfo && <ChallengePanel challengeInfo={challengeInfo} onVote={onVote} />}
                        </div>
                    )}
                </div>
                <RoomChat
                    messages={allMessages.filter(m => m.roomId === gameState.id)}
                    onSend={onSendMessage}
                    currentUser={currentUser}
                    gameState={gameState}
                />
            </div>
        </div>
    );
};
