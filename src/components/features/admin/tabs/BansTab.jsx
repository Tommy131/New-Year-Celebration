import React, { memo } from 'react';
import { RefreshCw } from 'lucide-react';

const BansTab = ({ bannedUsers, adminActions }) => {
    return (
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
    );
};

export default memo(BansTab);
