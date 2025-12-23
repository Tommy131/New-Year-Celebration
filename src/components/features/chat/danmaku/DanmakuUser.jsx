import React from 'react';
import { Sparkles } from 'lucide-react';

export const DanmakuUser = ({ user, text, color }) => (
    <div className="danmaku-user">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/30 backdrop-blur-sm border border-white/10 shadow-lg">
            <Sparkles className="w-3 h-3" style={{ color }} />
            <span
                className="text-lg font-bold drop-shadow-lg"
                style={{ color }}
            >
                {user}
            </span>
            <span className="text-white/50 text-sm">:</span>
            <span className="text-base font-medium text-white drop-shadow-md">
                {text}
            </span>
        </div>
    </div>
);
