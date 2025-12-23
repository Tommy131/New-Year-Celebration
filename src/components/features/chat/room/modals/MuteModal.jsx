import React from 'react';
import { VolumeX } from 'lucide-react';

export const MuteModal = ({
    show,
    username,
    muteDuration,
    setMuteDuration,
    onClose,
    onMute,
    onUnmute
}) => {
    if (!show) return null;

    return (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 rounded-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-gray-900 border border-white/20 p-5 rounded-xl w-full max-w-xs shadow-2xl space-y-4">
                <h3 className="text-white font-bold flex items-center gap-2">
                    <VolumeX className="text-orange-400 w-5 h-5" />
                    禁言管理: {username}
                </h3>
                <div className="space-y-3">
                    <div>
                        <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">禁言时长 (分钟)</label>
                        <input
                            type="number"
                            value={muteDuration}
                            onChange={(e) => setMuteDuration(Number(e.target.value))}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm"
                        />
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button onClick={onClose} className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-white text-xs hover:bg-white/10 transition">取消</button>
                        <button onClick={onUnmute} className="flex-1 px-3 py-2 rounded-lg bg-green-600/20 text-green-400 text-xs font-bold border border-green-500/30">解禁</button>
                        <button onClick={onMute} className="flex-1 px-3 py-2 rounded-lg bg-orange-600 text-white text-xs font-bold shadow-lg">禁言</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
