import React from 'react';
import { Crown, Sparkles, Zap } from 'lucide-react';

export const DanmakuRoot = ({ user, text }) => (
    <div className="danmaku-root group">
        {/* Outer Glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/0 via-yellow-400/30 to-yellow-400/0 blur-xl animate-pulse-glow" />

        {/* Main Content */}
        <div className="relative flex items-center gap-2 px-5 py-2 rounded-full border-2 border-yellow-400/60 bg-gradient-to-r from-yellow-500/30 via-orange-500/30 to-yellow-500/30 backdrop-blur-md shadow-2xl">
            <div className="relative">
                <Crown className="w-5 h-5 text-yellow-300 animate-bounce-slow drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                <Sparkles className="w-3 h-3 text-yellow-200 absolute -top-1 -right-1 animate-spin-slow" />
            </div>

            <span className="text-xs font-black bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent tracking-wider drop-shadow-lg">
                PREMIUM
            </span>

            <span className="text-2xl font-black bg-gradient-to-r from-yellow-200 via-yellow-100 to-yellow-200 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(251,191,36,0.6)] tracking-tight">
                {user}
            </span>

            <Zap className="w-4 h-4 text-yellow-300 animate-pulse" />

            <span className="text-xl font-bold text-yellow-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                {text}
            </span>
        </div>

        {/* Particles */}
        <div className="particle particle-1" />
        <div className="particle particle-2" />
        <div className="particle particle-3" />
    </div>
);
