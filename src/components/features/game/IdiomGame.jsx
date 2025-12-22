import React, { useState, useEffect } from 'react';
import { Trophy, Timer, Swords, User, Send, Check, X, ShieldAlert } from 'lucide-react';
import { GAME_STATE, VALIDATION } from '../../../utils/constants';

export const IdiomGame = ({
    gameState,
    gamePlayers,
    winner,
    invitation,
    isJoined,
    challengeInfo,
    onJoin,
    onSubmit,
    onChallenge,
    onVote,
    currentUser,
    onCloseWinner
}) => {
    const [idiomInput, setIdiomInput] = useState('');
    const isMyTurn = gameState.currentTurn === currentUser;
    const [timeLeft, setTimeLeft] = useState(gameState.turnTime);
    const [assemblyTimeLeft, setAssemblyTimeLeft] = useState(gameState.assemblyTimeout || 60);

    useEffect(() => {
        if (gameState.state === GAME_STATE.PLAYING) {
            setTimeLeft(gameState.turnTime);
            const timer = setInterval(() => {
                setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [gameState.state, gameState.currentTurn, gameState.turnTime]);

    useEffect(() => {
        if (invitation) {
            setAssemblyTimeLeft(gameState.assemblyTimeout || 60);
            const timer = setInterval(() => {
                setAssemblyTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [invitation, gameState.assemblyTimeout]);

    const handleSend = () => {
        // 使用常量验证成语长度
        const idiom = idiomInput.trim();
        if (VALIDATION.IDIOM_REGEX.test(idiom)) {
            onSubmit(idiom);
            setIdiomInput('');
        }
    };

    if (winner) {
        return (
            <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in duration-500">
                <div className="relative flex flex-col items-center p-12 text-center">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-yellow-500/20 blur-3xl rounded-full animate-pulse-glow" />

                    <div className="relative z-10 animate-bounce-slow">
                        <Trophy className="w-32 h-32 text-yellow-400 drop-shadow-[0_0_50px_rgba(251,191,36,0.8)]" />
                    </div>

                    <h2 className="relative z-10 text-6xl font-black text-white mt-8 tracking-tighter">
                        🏆 接龙王者 🏆
                    </h2>
                    <p className="relative z-10 text-3xl font-bold text-yellow-200 mt-4 drop-shadow-md">
                        祝贺 {winner} 赢得最终胜利！
                    </p>

                    <div className="mt-12 flex gap-4">
                        {['🎉', '🎊', '🎇', '✨', '🏆', '🔥'].map((emoji, i) => (
                            <span key={i} className="text-4xl animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>{emoji}</span>
                        ))}
                    </div>

                    <button
                        onClick={onCloseWinner}
                        className="relative z-50 mt-12 px-10 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-2xl transition-all transform hover:scale-110 active:scale-95 shadow-[0_0_30px_rgba(234,179,8,0.5)] border-2 border-yellow-300"
                    >
                        太强了！关闭
                    </button>
                </div>
            </div>
        );
    }

    if (invitation) {
        const progress = (assemblyTimeLeft / (gameState.assemblyTimeout || 60)) * 100;

        return (
            <div className="fixed bottom-24 right-6 z-[100] w-72 animate-in slide-in-from-right-10 duration-500">
                <div className="relative bg-gradient-to-br from-indigo-900/95 via-purple-900/95 to-black/95 backdrop-blur-2xl rounded-3xl p-6 shadow-2xl overflow-hidden group border border-white/10">
                    {/* Dynamic Progress Border */}
                    <div className="absolute inset-0 pointer-events-none">
                        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                            <rect
                                x="0" y="0" width="100" height="100"
                                fill="none"
                                stroke="url(#cardGradient)"
                                strokeWidth="1.5"
                                strokeDasharray="400"
                                strokeDashoffset={400 * (1 - progress / 100)}
                                className="transition-all duration-1000 ease-linear"
                            />
                            <defs>
                                <linearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#ec4899" />
                                    <stop offset="50%" stopColor="#8b5cf6" />
                                    <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>

                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent animate-pulse-glow" />

                    <div className="flex justify-between items-start mb-4">
                        <Swords className="w-12 h-12 text-pink-400 animate-pulse" />

                        {/* Countdown Display Ring */}
                        <div className="relative flex items-center justify-center w-12 h-12">
                            <svg className="w-full h-full -rotate-90">
                                <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none" />
                                <circle
                                    cx="24" cy="24" r="20"
                                    stroke="#ec4899" strokeWidth="3" fill="none"
                                    strokeDasharray="125.6"
                                    strokeDashoffset={125.6 * (1 - progress / 100)}
                                    className="transition-all duration-1000 ease-linear"
                                />
                            </svg>
                            <span className="absolute text-[11px] font-black text-pink-400">{assemblyTimeLeft}s</span>
                        </div>
                    </div>

                    <h3 className="text-xl font-black text-white mb-2 leading-tight">成语接龙战局<br />正式开启！</h3>
                    <p className="text-purple-200/70 text-sm mb-4">来自 <span className="text-white font-bold">{invitation.initiator}</span> 的战书，敢挑战吗？</p>

                    <div className="flex items-center justify-between mb-4">
                        <div className="text-xs text-white/40 uppercase tracking-widest font-bold">目前集结</div>
                        <div className="text-white font-black text-xl">{gameState.playerCount}<span className="text-white/30 text-xs">/{invitation.minPlayers}</span></div>
                    </div>

                    {isJoined ? (
                        <div className="w-full bg-green-500/20 border border-green-500/30 text-green-400 py-3 rounded-2xl text-center font-bold animate-pulse">
                            已在阵中，等待开局...
                        </div>
                    ) : (
                        <button
                            onClick={onJoin}
                            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3.5 rounded-2xl font-black shadow-lg shadow-pink-500/30 hover:shadow-pink-500/50 hover:brightness-110 transition-all transform hover:scale-[1.02] active:scale-95"
                        >
                            应战入局
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (gameState.state === GAME_STATE.PLAYING) {
        return (
            <>
                {/* Background Game Effect */}
                <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-30">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-pink-500/20 -translate-y-1/2 blur-2xl animate-pulse" />
                    <div className="absolute top-0 left-1/2 w-1 h-full bg-blue-500/10 -translate-x-1/2 blur-2xl" />
                    <div className="absolute inset-0 flex items-center justify-center select-none">
                        <div className="text-[20vw] font-black text-white/[0.03] rotate-[-10deg] animate-pulse">VERSUS</div>
                    </div>
                </div>

                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[50] w-full max-w-lg px-4 animate-in slide-in-from-top-4 duration-500">
                    <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent transition-all duration-1000" style={{ width: `${(timeLeft / gameState.turnTime) * 100}%` }} />

                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-xl bg-white/5 border border-white/10 ${isMyTurn ? 'animate-pulse ring-2 ring-pink-500' : ''}`}>
                                    <User className={`w-5 h-5 ${isMyTurn ? 'text-pink-400' : 'text-white/40'}`} />
                                </div>
                                <div>
                                    <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold leading-none mb-1">当前回合</div>
                                    <div className={`text-sm font-black ${isMyTurn ? 'text-pink-400' : 'text-white'}`}>
                                        {isMyTurn ? '到你接了！' : gameState.currentTurn}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 border border-white/10">
                                <Timer className={`w-4 h-4 ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-white/60'}`} />
                                <span className={`text-sm font-black mono ${timeLeft < 10 ? 'text-red-500' : 'text-white'}`}>{timeLeft}s</span>
                            </div>
                        </div>

                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 flex flex-col items-center text-center">
                            <div className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold mb-2">上一个成语是</div>
                            <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-500 tracking-widest">
                                {gameState.lastIdiom || '等待首位发布...'}
                            </div>
                        </div>

                        {isMyTurn && (
                            <div className="px-4 py-3 bg-pink-500/10 border border-pink-500/30 rounded-xl text-center animate-pulse mb-2">
                                <p className="text-pink-400 text-xs font-bold uppercase tracking-widest">请直接在下方聊天框输入四字成语！</p>
                            </div>
                        )}

                        {isJoined && gameState.lastIdiom && !challengeInfo && gameState.lastIdiomPlayer !== currentUser && (
                            <button
                                onClick={onChallenge}
                                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-400 text-sm font-black hover:bg-orange-500/20 transition-all transform active:scale-95 shadow-lg"
                            >
                                <ShieldAlert className="w-5 h-5 shadow-inner" /> 质疑该成语 (真伪辨析)
                            </button>
                        )}

                        {challengeInfo && isJoined && (
                            <div className="mt-6 p-5 bg-gradient-to-br from-red-500/20 to-orange-500/20 border-2 border-red-500/40 rounded-3xl animate-in zoom-in-95 shadow-2xl">
                                <div className="text-sm font-black text-red-400 mb-4 flex items-center gap-3 justify-center">
                                    <Swords className="w-6 h-6 animate-bounce" />
                                    <span>决议中：{challengeInfo.challenger} 正在质疑 {challengeInfo.target}</span>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => onVote(true)}
                                        className="flex-[1.5] bg-red-600 hover:bg-red-500 text-white text-sm font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.4)] active:scale-90"
                                    >
                                        <Check className="w-5 h-5" /> 同意质疑
                                    </button>
                                    <button
                                        onClick={() => onVote(false)}
                                        className="flex-1 bg-white/10 hover:bg-white/20 text-white text-sm font-black py-4 rounded-2xl transition-all border border-white/20 active:scale-90"
                                    >
                                        <X className="w-5 h-5 mx-auto" />
                                    </button>
                                </div>
                                <p className="text-[10px] text-white/40 text-center mt-3 font-bold uppercase tracking-widest">超过半数赞成即可判定无效</p>
                            </div>
                        )}
                    </div>
                </div>
            </>
        );
    }

    return null;
};
