import React from 'react';
import { UserX } from 'lucide-react';

export const BanModal = ({
    show,
    username,
    banDuration,
    setBanDuration,
    banReason,
    setBanReason,
    onClose,
    onBan
}) => {
    if (!show) return null;

    return (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 rounded-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-gray-900 border border-white/20 p-5 rounded-xl w-full max-w-xs shadow-2xl space-y-4">
                <h3 className="text-white font-bold flex items-center gap-2">
                    <UserX className="text-red-400 w-5 h-5" />
                    封禁用户: {username}
                </h3>
                <div className="space-y-3">
                    <div>
                        <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                            封禁时长 (小时, 0=永久)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={banDuration}
                            onChange={(e) => setBanDuration(Math.max(0, Number(e.target.value)))}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm outline-none focus:border-red-500/50"
                        />
                    </div>
                    <div>
                        <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                            封禁原因 *
                        </label>
                        <textarea
                            value={banReason}
                            onChange={(e) => setBanReason(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm h-20 resize-none outline-none focus:border-red-500/50"
                            placeholder="请详细描述违规行为..."
                            maxLength={200}
                        />
                        <div className="text-right text-[10px] text-white/30 mt-1">
                            {banReason.length}/200
                        </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-white text-xs hover:bg-white/10 transition"
                        >
                            取消
                        </button>
                        <button
                            onClick={onBan}
                            disabled={!banReason.trim()}
                            className={`flex-1 px-3 py-2 rounded-lg text-white text-xs transition font-bold ${banReason.trim()
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-red-900/30 cursor-not-allowed'
                                }`}
                        >
                            确认封禁
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
