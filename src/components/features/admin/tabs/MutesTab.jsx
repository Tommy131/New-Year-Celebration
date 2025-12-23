import React, { useState, memo } from 'react';
import { Clock, Search, RefreshCw, Users, ShieldAlert } from 'lucide-react';

const MutesTab = ({ mutedUsers, adminActions }) => {
    const [muteSearch, setMuteSearch] = useState('');

    const filteredMutedUsers = mutedUsers.filter(u =>
        u.username.toLowerCase().includes(muteSearch.toLowerCase())
    );

    return (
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
                {filteredMutedUsers.length === 0 ? (
                    <div className="md:col-span-2 text-center py-20 bg-white/5 rounded-2xl text-white/20 border border-dashed border-white/10 flex flex-col items-center gap-3">
                        <Users className="w-8 h-8 opacity-20" />
                        暂无正在被禁言的用户
                    </div>
                ) : (
                    filteredMutedUsers.map(user => (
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
                                {user.mute_reason && (
                                    <div className="text-[10px] text-white/30 italic mt-1 border-t border-white/5 pt-1 flex items-start gap-1">
                                        <span className="shrink-0">原因:</span>
                                        <span className="text-red-400/80 break-words line-clamp-2" title={user.mute_reason}>{user.mute_reason}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default memo(MutesTab);
