import React from 'react';
import { Shield, Sparkles } from 'lucide-react';

export const DanmakuAdmin = ({ user, text }) => (
    <div className="danmaku-admin">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-purple-400/20 to-blue-400/0 blur-lg" />

        <div className="relative flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-400/50 bg-gradient-to-r from-blue-500/25 via-purple-500/25 to-blue-500/25 backdrop-blur-sm shadow-xl">
            <Shield className="w-4 h-4 text-blue-300 animate-pulse-slow drop-shadow-[0_0_4px_rgba(96,165,250,0.6)]" />

            <span className="text-[10px] font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent tracking-wide">
                STAFF
            </span>

            <span className="text-xl font-bold bg-gradient-to-r from-blue-200 to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
                {user}
            </span>

            <span className="text-blue-300">•</span>

            <span className="text-lg font-semibold text-blue-50 drop-shadow-md">
                {text}
            </span>
        </div>

        <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-blue-300 animate-ping opacity-75" />
    </div>
);
