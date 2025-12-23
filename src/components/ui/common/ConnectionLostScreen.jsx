import React from 'react';
import { WifiOff, Loader2 } from 'lucide-react';

const ConnectionLostScreen = () => {
    return (
        <div className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center text-white p-6 animate-in fade-in duration-1000">
            <div className="relative mb-12 group">
                {/* 脉冲光效 */}
                <div className="absolute inset-0 bg-red-500/20 blur-[50px] rounded-full animate-pulse-slow"></div>
                <div className="absolute inset-0 bg-orange-500/10 blur-[30px] rounded-full animate-pulse delay-700"></div>

                {/* 中心图标 */}
                <div className="relative bg-gradient-to-b from-white/10 to-transparent p-8 rounded-full border border-white/10 shadow-[0_0_50px_rgba(239,68,68,0.2)] backdrop-blur-md transform transition-transform duration-700 hover:scale-105">
                    <WifiOff className="w-20 h-20 text-red-500/90 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse" />
                </div>
            </div>

            <h2 className="text-4xl font-black mb-6 tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-red-400 via-orange-400 to-yellow-400 drop-shadow-sm text-center">
                CONNECTION LOST
            </h2>

            <div className="text-center space-y-6 max-w-lg">
                <p className="text-white/70 text-xl font-medium leading-relaxed">
                    信号迷失在数字宇宙中...
                </p>
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 backdrop-blur-sm">
                    <p className="text-white/40 text-sm flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin text-orange-400" />
                        <span>正在尝试重建神经连接通道...</span>
                    </p>
                </div>
            </div>

            {/* 装饰性背景元素 - 星空浮动效果 */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-1/4 left-1/5 w-1 h-1 bg-white/30 rounded-full animate-twinkle"></div>
                <div className="absolute top-3/4 left-1/3 w-1.5 h-1.5 bg-red-400/20 rounded-full animate-float-slow"></div>
                <div className="absolute bottom-1/4 right-1/5 w-1 h-1 bg-orange-300/30 rounded-full animate-twinkle delay-1000"></div>
                <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-white/10 rounded-full animate-ping duration-[5000ms]"></div>
            </div>
        </div>
    );
};

export default ConnectionLostScreen;
