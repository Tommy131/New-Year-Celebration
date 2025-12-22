import React, { useState } from 'react';
import { ShieldAlert, Users, Ban, Trash2, UserPlus, X, RefreshCw, Clock, History, Globe, ArrowUpDown, Gamepad2, Swords, Search } from 'lucide-react';

export const AdminPanel = ({ role, currentUser, profanityList, userList, adminActions, onClose, gameState }) => {
    const [activeTab, setActiveTab] = useState('users');
    const [newBadWord, setNewBadWord] = useState('');
    const [sortByDateDesc, setSortByDateDesc] = useState(true);
    const [muteDurationInput, setMuteDurationInput] = useState(5);
    const [muteSearch, setMuteSearch] = useState('');

    // Initial game settings from gameState or defaults
    const [localSettings, setLocalSettings] = useState({
        minPlayers: gameState?.minPlayers || 10,
        turnTime: gameState?.turnTime || 30,
        muteDuration: gameState?.muteDuration || 5,
        assemblyTimeout: gameState?.assemblyTimeout || 60
    });

    const isRoot = role === 'root';
    const bannedUsers = userList.filter(u => Number(u.is_banned) === 1 || u.is_banned === true);
    const mutedUsers = userList.filter(u => Number(u.is_muted) === 1 || u.is_muted === true);

    // Sorting logic
    const sortedUserList = [...userList].sort((a, b) => {
        if (a.role === 'root' && b.role !== 'root') return -1;
        if (b.role === 'root' && a.role !== 'root') return 1;
        const dateA = new Date(a.created_at || 0);
        const dateB = new Date(b.created_at || 0);
        return sortByDateDesc ? dateB - dateA : dateA - dateB;
    });

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/20 rounded-2xl w-full max-w-5xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="text-yellow-500 w-6 h-6" />
                        <h2 className="text-xl font-bold text-white">管理控制台 <span className="text-xs font-normal text-white/40 ml-2">({role.toUpperCase()})</span></h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/60 transition">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/10 bg-black/10 overflow-x-auto custom-scrollbar">
                    <button onClick={() => setActiveTab('users')} className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'users' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}>
                        <Users className="w-4 h-4 inline mr-2" /> 用户管理 ({userList.length})
                    </button>
                    <button onClick={() => setActiveTab('bans')} className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'bans' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}>
                        <History className="w-4 h-4 inline mr-2" /> 封禁记录 ({bannedUsers.length})
                    </button>
                    <button onClick={() => setActiveTab('mutes')} className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'mutes' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}>
                        <Clock className="w-4 h-4 inline mr-2" /> 禁言记录 ({mutedUsers.length})
                    </button>
                    <button onClick={() => setActiveTab('profanity')} className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'profanity' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}>
                        <Ban className="w-4 h-4 inline mr-2" /> 词库管理
                    </button>
                    <button onClick={() => setActiveTab('game')} className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'game' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}>
                        <Gamepad2 className="w-4 h-4 inline mr-2" /> 游戏策略
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/40">
                    {activeTab === 'users' && (
                        <div className="space-y-2">
                            <div className="grid grid-cols-8 text-[10px] uppercase font-bold text-white/40 mb-2 px-2 items-center">
                                <div className="col-span-2">基本资料</div>
                                <div className="col-span-2">邮箱 / 网络地址</div>
                                <div>核心状态</div>
                                <div className="col-span-3 flex justify-end gap-2 px-2 items-center">
                                    <span className="text-[9px] mr-2">禁言时长 (分):</span>
                                    <input
                                        type="number"
                                        value={muteDurationInput}
                                        onChange={(e) => setMuteDurationInput(Number(e.target.value))}
                                        className="w-12 bg-black/40 border border-white/10 rounded px-1.5 py-0.5 text-white mr-4 outline-none focus:border-yellow-500/50"
                                    />
                                    <button onClick={() => setSortByDateDesc(!sortByDateDesc)} className="flex items-center gap-1 hover:text-yellow-500 transition">
                                        <ArrowUpDown className="w-3 h-3" /> {sortByDateDesc ? '最新' : '最早'}
                                    </button>
                                </div>
                            </div>
                            {sortedUserList.map(user => (
                                <div key={user.uuid} className="grid grid-cols-8 items-center bg-white/5 border border-white/10 rounded-xl p-3 hover:bg-white/10 transition group">
                                    <div className="col-span-2">
                                        <div className="text-sm font-bold text-white flex items-center gap-2">
                                            {user.username}
                                            {user.role === 'root' && <span className="text-[8px] bg-yellow-500 text-black px-1 rounded font-black">ROOT</span>}
                                            {user.role === 'admin' && <span className="text-[8px] bg-blue-500 text-white px-1 rounded font-black">ADMIN</span>}
                                        </div>
                                        <div className="text-[9px] text-white/20 font-mono mt-0.5 truncate pr-4">{user.uuid}</div>
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <div className="text-[11px] text-white/60 truncate">{user.email || '私密'}</div>
                                        {isRoot && user.ip && <div className="text-[10px] text-blue-400 font-mono flex items-center gap-1"><Globe className="w-2.5 h-2.5" /> {user.ip}</div>}
                                    </div>
                                    <div>
                                        <div className="flex flex-col gap-1 text-[10px] font-bold">
                                            {user.is_banned ? (
                                                <span className="text-red-500 px-1.5 py-0.5 bg-red-500/10 rounded w-fit border border-red-500/20">已封印</span>
                                            ) : user.is_muted ? (
                                                <span className="text-orange-500 px-1.5 py-0.5 bg-orange-500/10 rounded w-fit animate-pulse border border-orange-500/20">禁言中</span>
                                            ) : (
                                                <span className="text-green-500/80 px-1.5 py-0.5 bg-green-500/10 rounded w-fit border border-green-500/20">正常</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="col-span-3 flex justify-end gap-2">
                                        {user.role !== 'root' && (
                                            <>
                                                {user.is_muted ? (
                                                    <button onClick={() => adminActions.unmuteUser(user.uuid)} className="p-2 rounded-lg bg-green-600/10 text-green-500 hover:bg-green-600 hover:text-white transition-all shadow-lg" title="解除禁言">
                                                        <RefreshCw className="w-4 h-4" />
                                                    </button>
                                                ) : (
                                                    <button onClick={() => adminActions.muteUser(user.uuid, muteDurationInput)} className="p-2 rounded-lg bg-orange-600/10 text-orange-500 hover:bg-orange-600 hover:text-white transition-all shadow-lg" title="设置禁言">
                                                        <Clock className="w-4 h-4" />
                                                    </button>
                                                )}

                                                {!user.is_banned && (
                                                    <button
                                                        onClick={() => adminActions.banUser(user.uuid, '违反社区准则', 24)}
                                                        className={`p-2 rounded-lg transition-all ${(user.role === 'admin' && role !== 'root') || user.username === currentUser
                                                            ? 'opacity-20 cursor-not-allowed bg-white/5 text-white/20'
                                                            : 'bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white shadow-lg'
                                                            }`}
                                                        disabled={(user.role === 'admin' && role !== 'root') || user.username === currentUser}
                                                        title="封禁"
                                                    >
                                                        <Ban className="w-4 h-4" />
                                                    </button>
                                                )}

                                                {isRoot && user.username !== currentUser && (
                                                    <button
                                                        onClick={() => adminActions.assignRole(user.uuid, user.role === 'admin' ? 'user' : 'admin')}
                                                        className={`p-2 rounded-lg transition-all ${user.role === 'admin' ? 'bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white' : 'bg-cyan-600/10 text-cyan-500 hover:bg-cyan-600 hover:text-white'} shadow-lg`}
                                                        title="变更职权"
                                                    >
                                                        <UserPlus className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'bans' && (
                        <div className="space-y-3">
                            {bannedUsers.length === 0 ? (
                                <div className="text-center py-20 bg-white/5 rounded-2xl text-white/20 border border-dashed border-white/10">暂无生效中的封禁记录</div>
                            ) : (
                                bannedUsers.map(user => (
                                    <div key={user.uuid} className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex flex-col gap-3 group hover:border-red-500/40 transition-all">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 font-bold">{user.username[0].toUpperCase()}</div>
                                                <div>
                                                    <div className="text-white font-bold">{user.username}</div>
                                                    <div className="text-[10px] text-white/40 font-mono">{user.uuid}</div>
                                                </div>
                                            </div>
                                            <button onClick={() => adminActions.unbanUser(user.uuid)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95">
                                                <RefreshCw className="w-3 h-3" /> 解除封印
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-black/40 p-3 rounded-lg border border-white/5">
                                            <div><div className="text-[10px] text-white/40 uppercase mb-1 font-bold">判决理由</div><div className="text-xs text-white bg-red-500/10 px-2 py-1 rounded border border-red-500/20 truncate">{user.ban_reason}</div></div>
                                            <div><div className="text-[10px] text-white/40 uppercase mb-1 font-bold">执行官</div><div className="text-xs text-yellow-500 font-bold">@{user.banned_by_name || '系统'}</div></div>
                                            <div><div className="text-[10px] text-white/40 uppercase mb-1 font-bold">生效时间</div><div className="text-xs text-white/80">{new Date(user.banned_at).toLocaleString()}</div></div>
                                            <div><div className="text-[10px] text-white/40 uppercase mb-1 font-bold">预计到期</div><div className="text-xs text-red-400 font-bold">{user.ban_expires ? new Date(user.ban_expires).toLocaleString() : '永久封禁'}</div></div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'mutes' && (
                        <div className="space-y-4">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col md:flex-row gap-4 items-center justify-between">
                                <div className="text-white/60 text-sm italic font-medium flex items-center gap-2"><Clock className="w-4 h-4" /> 通讯状态实时受控面板</div>
                                <div className="flex gap-2 relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
                                    <input
                                        type="text"
                                        placeholder="搜索受限用户..."
                                        value={muteSearch}
                                        onChange={(e) => setMuteSearch(e.target.value)}
                                        className="bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white outline-none focus:border-orange-500/50 transition-all w-48 focus:w-64"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {mutedUsers.filter(u => u.username.toLowerCase().includes(muteSearch.toLowerCase())).length === 0 ? (
                                    <div className="md:col-span-2 text-center py-20 bg-white/5 rounded-2xl text-white/20 border border-dashed border-white/10 flex flex-col items-center gap-3">
                                        <Users className="w-8 h-8 opacity-20" />
                                        暂无正在被禁言的用户
                                    </div>
                                ) : (
                                    mutedUsers.filter(u => u.username.toLowerCase().includes(muteSearch.toLowerCase())).map(user => (
                                        <div key={user.uuid} className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4 flex flex-col gap-3 group hover:border-orange-500/40 transition-all shadow-lg overflow-hidden relative">
                                            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                                                <ShieldAlert className="w-20 h-20 text-orange-500" />
                                            </div>
                                            <div className="flex items-center justify-between relative z-10">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 font-black shadow-inner">{user.username[0].toUpperCase()}</div>
                                                    <div>
                                                        <div className="text-white font-bold">{user.username}</div>
                                                        <div className="text-[10px] text-white/20 font-mono italic">{user.uuid}</div>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => adminActions.unmuteUser(user.uuid)}
                                                    className="p-2.5 bg-green-600/20 hover:bg-green-600 text-green-400 hover:text-white rounded-xl transition-all shadow-xl group/btn active:scale-90"
                                                    title="立即解除禁言"
                                                >
                                                    <RefreshCw className="w-4 h-4 group-active/btn:rotate-180 transition-transform duration-500" />
                                                </button>
                                            </div>
                                            <div className="bg-black/40 p-3 rounded-lg border border-white/5 flex flex-col gap-2 relative z-10">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-3.5 h-3.5 text-orange-400" />
                                                        <span className="text-[10px] text-white/60 font-medium">当前状态: </span>
                                                        <span className="text-[10px] text-orange-400 font-black animate-pulse uppercase tracking-widest bg-orange-500/10 px-2 py-0.5 rounded">禁言受限中</span>
                                                    </div>
                                                    <div className="text-[10px] text-white/40">
                                                        {user.mute_expires ? (
                                                            <>到期: <span className="text-white/80">{new Date(user.mute_expires).toLocaleString()}</span></>
                                                        ) : (
                                                            '永久禁言'
                                                        )}
                                                    </div>
                                                </div>
                                                {user.muted_by_uuid && (
                                                    <div className="text-[10px] text-white/30 italic">
                                                        执行人: <span className="text-white/50">{user.muted_by_uuid === 'system' ? '系统自动' : (user.muted_by_name ? `@${user.muted_by_name}` : '管理人员')}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'profanity' && (
                        <div className="space-y-4">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col gap-4">
                                <div className="flex gap-2">
                                    <input type="text" value={newBadWord} onChange={(e) => setNewBadWord(e.target.value)} placeholder="输入待屏蔽词汇..." className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-yellow-500/50 outline-none transition-all placeholder:text-white/10" />
                                    <button onClick={() => { if (newBadWord.trim()) { adminActions.addProfanity(newBadWord.trim()); setNewBadWord(''); } }} className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl transition text-sm font-bold shadow-lg active:scale-95">记录词库</button>
                                </div>
                                <p className="text-[10px] text-white/30 italic">此处录入生效后，全局聊天室、许愿墙、游戏昵称均将应用该屏蔽策略。</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {profanityList.length === 0 ? (
                                    <div className="w-full text-center py-10 text-white/10 italic text-sm">干净整洁，暂无屏蔽词汇</div>
                                ) : (
                                    profanityList.map(word => (
                                        <div key={word} className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-sm text-white group hover:border-red-500/50 hover:bg-red-500/5 transition-all shadow-sm">
                                            {word}
                                            <button onClick={() => adminActions.removeProfanity(word)} className="text-white/20 group-hover:text-red-500 transition-all hover:scale-125"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'game' && (
                        <div className="space-y-6 max-w-2xl mx-auto py-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5">
                                    <Gamepad2 className="w-32 h-32" />
                                </div>
                                <h3 className="text-lg font-bold text-white flex items-center gap-2 relative z-10"><Swords className="w-5 h-5 text-pink-500" /> 接龙逻辑中心管理</h3>
                                <div className="space-y-6 relative z-10">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center text-sm">
                                            <label className="text-white/60 font-medium tracking-tight">起征人数目标 (Minimum Players)</label>
                                            <span className="text-white font-black px-3 py-1 bg-pink-500/20 text-pink-400 rounded-lg text-xs border border-pink-500/20">{localSettings.minPlayers} 人</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="2"
                                            max="50"
                                            value={localSettings.minPlayers}
                                            onChange={(e) => setLocalSettings({ ...localSettings, minPlayers: e.target.value })}
                                            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:accent-pink-400 transition-all"
                                            style={{ background: `linear-gradient(to right, #ec4899 ${(localSettings.minPlayers - 2) / (50 - 2) * 100}%, rgba(255,255,255,0.1) ${(localSettings.minPlayers - 2) / (50 - 2) * 100}%)` }}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center text-sm">
                                            <label className="text-white/60 font-medium tracking-tight">响应时间上限 (Turn Duration)</label>
                                            <span className="text-white font-black px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs border border-blue-500/20">{localSettings.turnTime} 秒</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="180"
                                            value={localSettings.turnTime}
                                            onChange={(e) => setLocalSettings({ ...localSettings, turnTime: e.target.value })}
                                            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:accent-blue-400 transition-all"
                                            style={{ background: `linear-gradient(to right, #3b82f6 ${(localSettings.turnTime - 5) / (180 - 5) * 100}%, rgba(255,255,255,0.1) ${(localSettings.turnTime - 5) / (180 - 5) * 100}%)` }}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center text-sm">
                                            <label className="text-white/60 font-medium tracking-tight">违规惩罚刑期 (Mute Penalty)</label>
                                            <span className="text-white font-black px-3 py-1 bg-orange-500/20 text-orange-400 rounded-lg text-xs border border-orange-500/20">{localSettings.muteDuration} 分钟</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="1440"
                                            value={localSettings.muteDuration}
                                            onChange={(e) => setLocalSettings({ ...localSettings, muteDuration: e.target.value })}
                                            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-500 focus:accent-orange-400 transition-all"
                                            style={{ background: `linear-gradient(to right, #f97316 ${(localSettings.muteDuration - 1) / (1440 - 1) * 100}%, rgba(255,255,255,0.1) ${(localSettings.muteDuration - 1) / (1440 - 1) * 100}%)` }}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center text-sm">
                                            <label className="text-white/60 font-medium tracking-tight">组队窗口期 (Assembly Timeout)</label>
                                            <span className="text-white font-black px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs border border-green-500/20">{localSettings.assemblyTimeout} 秒</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="10"
                                            max="600"
                                            value={localSettings.assemblyTimeout}
                                            onChange={(e) => setLocalSettings({ ...localSettings, assemblyTimeout: e.target.value })}
                                            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-green-500 focus:accent-green-400 transition-all"
                                            style={{ background: `linear-gradient(to right, #22c55e ${(localSettings.assemblyTimeout - 10) / (600 - 10) * 100}%, rgba(255,255,255,0.1) ${(localSettings.assemblyTimeout - 10) / (600 - 10) * 100}%)` }}
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={() => adminActions.updateGameConfig(localSettings)}
                                    className="w-full py-4 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:via-purple-500 hover:to-indigo-500 text-white rounded-xl font-black shadow-xl transition-all active:scale-95 border border-white/10"
                                >同步至全局规则</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
