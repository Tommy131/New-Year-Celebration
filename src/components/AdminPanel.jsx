import React, { useState } from 'react';
import { ShieldAlert, Users, Ban, Trash2, UserPlus, X, RefreshCw, Clock, History, Globe, ArrowUpDown } from 'lucide-react';

export const AdminPanel = ({ role, currentUser, profanityList, userList, adminActions, onClose }) => {
    const [activeTab, setActiveTab] = useState('users');
    const [newBadWord, setNewBadWord] = useState('');
    const [sortByDateDesc, setSortByDateDesc] = useState(true);

    const isRoot = role === 'root';
    const bannedUsers = userList.filter(u => u.is_banned);

    // Sorting logic
    const sortedUserList = [...userList].sort((a, b) => {
        // 1. Root admin always at top
        if (a.role === 'root' && b.role !== 'root') return -1;
        if (b.role === 'root' && a.role !== 'root') return 1;

        // 2. Then by date
        const dateA = new Date(a.created_at || 0);
        const dateB = new Date(b.created_at || 0);
        return sortByDateDesc ? dateB - dateA : dateA - dateB;
    });

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/20 rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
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
                <div className="flex border-b border-white/10 bg-black/10 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'users' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}
                    >
                        <Users className="w-4 h-4 inline mr-2" /> 用户列表 ({userList.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('bans')}
                        className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'bans' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}
                    >
                        <History className="w-4 h-4 inline mr-2" /> 封禁记录 ({bannedUsers.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('profanity')}
                        className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap ${activeTab === 'profanity' ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5' : 'text-white/60 hover:text-white'}`}
                    >
                        <Ban className="w-4 h-4 inline mr-2" /> 屏蔽词库
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {activeTab === 'users' && (
                        <div className="space-y-2">
                            <div className="grid grid-cols-7 text-[10px] uppercase font-bold text-white/40 mb-2 px-2 items-center">
                                <div className="col-span-2">基本信息</div>
                                <div className="col-span-2">邮箱 / IP</div>
                                <div>状态</div>
                                <div className="col-span-2 flex justify-end gap-2 px-2">
                                    <button
                                        onClick={() => setSortByDateDesc(!sortByDateDesc)}
                                        className="flex items-center gap-1 hover:text-yellow-500 transition"
                                    >
                                        <ArrowUpDown className="w-3 h-3" />
                                        排序: {sortByDateDesc ? '最新优先' : '最早优先'}
                                    </button>
                                </div>
                            </div>
                            {sortedUserList.map(user => (
                                <div key={user.uuid} className="grid grid-cols-7 items-center bg-white/5 border border-white/10 rounded-xl p-3 hover:bg-white/10 transition">
                                    <div className="col-span-2">
                                        <div className="text-sm font-bold text-white flex items-center gap-2">
                                            {user.username}
                                            {user.role === 'root' && <span className="text-[8px] bg-yellow-500 text-black px-1 rounded">ROOT</span>}
                                            {user.role === 'admin' && <span className="text-[8px] bg-blue-500 text-white px-1 rounded">ADMIN</span>}
                                        </div>
                                        <div className="text-[9px] text-white/20 font-mono mt-0.5">{user.uuid}</div>
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <div className="text-[11px] text-white/60 truncate">{user.email || '私有/无邮箱'}</div>
                                        {isRoot && user.ip && (
                                            <div className="text-[10px] text-blue-400 font-mono flex items-center gap-1">
                                                <Globe className="w-2.5 h-2.5" /> {user.ip}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex flex-col gap-1 text-[10px] font-bold">
                                            {user.is_banned ? (
                                                <span className="text-red-500 px-1.5 py-0.5 bg-red-500/10 rounded w-fit">BANNED</span>
                                            ) : (
                                                <span className="text-green-500/80 px-1.5 py-0.5 bg-green-500/10 rounded w-fit whitespace-nowrap">ACTIVE</span>
                                            )}
                                            <span className="text-white/40 px-1.5">{new Date(user.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="col-span-2 flex justify-end gap-2">
                                        {/* Restriction: Cannot ban root, cannot ban yourself, and admins cannot ban other admins */}
                                        {!user.is_banned && user.role !== 'root' && (
                                            <button
                                                onClick={() => adminActions.banUser(user.uuid, '不当行为', 0)}
                                                className={`p-2 rounded-lg transition-all ${(user.role === 'admin' && role !== 'root') || user.username === currentUser
                                                    ? 'opacity-20 cursor-not-allowed bg-white/5 text-white/20'
                                                    : 'bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white'
                                                    }`}
                                                title={user.username === currentUser ? '不能封禁自己' : (user.role === 'admin' && role !== 'root') ? '权限不足' : '封禁'}
                                                disabled={(user.role === 'admin' && role !== 'root') || user.username === currentUser}
                                            >
                                                <Ban className="w-4 h-4" />
                                            </button>
                                        )}
                                        {isRoot && user.role !== 'root' && (
                                            <button
                                                onClick={() => adminActions.assignRole(user.uuid, user.role === 'admin' ? 'user' : 'admin')}
                                                className={`p-2 rounded-lg transition-all ${user.username === currentUser
                                                    ? 'opacity-20 cursor-not-allowed bg-white/5 text-white/20'
                                                    : user.role === 'admin' ? 'bg-orange-600/10 text-orange-500 hover:bg-orange-600 hover:text-white' : 'bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white'
                                                    }`}
                                                title={user.username === currentUser ? '不能修改自己' : user.role === 'admin' ? '降级为用户' : '设为管理员'}
                                                disabled={user.username === currentUser}
                                            >
                                                <UserPlus className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'bans' && (
                        <div className="space-y-3">
                            {bannedUsers.length === 0 ? (
                                <div className="text-center py-20 bg-white/5 rounded-2xl text-white/20 border border-dashed border-white/10">无记录</div>
                            ) : (
                                bannedUsers.map(user => (
                                    <div key={user.uuid} className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex flex-col gap-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 font-bold">
                                                    {user.username[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-white font-bold">{user.username}</div>
                                                    <div className="text-xs text-white/40">{user.uuid}</div>
                                                </div>
                                            </div>
                                            <button onClick={() => adminActions.unbanUser(user.uuid)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95">
                                                <RefreshCw className="w-3 h-3" /> 立即解封
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-black/40 p-3 rounded-lg border border-white/5">
                                            <div>
                                                <div className="text-[10px] text-white/40 uppercase mb-1 font-bold">封禁理由</div>
                                                <div className="text-xs text-white bg-red-500/10 px-2 py-1 rounded border border-red-500/20">{user.ban_reason || '未提供理由'}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-white/40 uppercase mb-1 font-bold">执行官</div>
                                                <div className="text-xs text-yellow-500 font-bold">@{user.banned_by_name || 'SYSTEM'}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-white/40 uppercase mb-1 font-bold">下达时间</div>
                                                <div className="text-xs text-white/80">{user.banned_at ? new Date(user.banned_at).toLocaleString() : '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-white/40 uppercase mb-1 font-bold">刑期</div>
                                                <div className="text-xs text-red-400 font-bold flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {user.ban_expires ? new Date(user.ban_expires).toLocaleString() : '永久封禁'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'profanity' && (
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newBadWord}
                                    onChange={(e) => setNewBadWord(e.target.value)}
                                    placeholder="输入不当词汇..."
                                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-yellow-500/50 outline-none transition-all"
                                />
                                <button
                                    onClick={() => {
                                        if (newBadWord.trim()) {
                                            adminActions.addProfanity(newBadWord.trim());
                                            setNewBadWord('');
                                        }
                                    }}
                                    className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl transition text-sm font-bold shadow-lg active:scale-95"
                                >扩充词库</button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {profanityList.map(word => (
                                    <div key={word} className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-sm text-white group hover:border-red-500 transition-all">
                                        {word}
                                        <button onClick={() => adminActions.removeProfanity(word)} className="text-white/20 group-hover:text-red-500 transition">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-white/10 text-right bg-black/30">
                    <p className="text-[10px] text-white/20 tracking-[0.2em] font-bold">CENTRAL ADMINISTRATION INTERFACE v2.2</p>
                </div>
            </div>
        </div>
    );
};
