import React from 'react';
import { Wifi, CheckCircle2 } from 'lucide-react';

const ConnectionRestoredScreen = () => {
    return (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex flex-col items-center justify-center text-white p-6 animate-in fade-in duration-300 pointer-events-none">
            <div className="relative mb-8 animate-bounce-slow">
                <div className="absolute inset-0 bg-green-500/20 blur-3xl rounded-full animate-pulse"></div>

                {/* 增加缩放进入动画 */}
                <div className="relative bg-white/10 p-8 rounded-full border border-green-500/30 shadow-[0_0_50px_rgba(34,197,94,0.3)] transform transition-all duration-500 animate-entrance-pop">
                    <Wifi className="w-16 h-16 text-green-400" />
                    <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow-lg animate-in zoom-in duration-500 delay-300 fill-mode-both">
                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                    </div>
                </div>
            </div>

            <h2 className="text-4xl font-black mb-3 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300 animate-slide-in-bottom">
                CONNECTION RESTORED
            </h2>

            <p className="text-white/60 text-lg font-medium animate-fade-in delay-200">
                信号重新捕获 · 欢迎回来
            </p>

            {/* 进度条动画，指示即将关闭 */}
            <div className="absolute bottom-20 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-green-500/50 animate-[width_3s_linear_forwards] w-0" style={{ width: '100%' }}></div>
            </div>
        </div>
    );
};

export default ConnectionRestoredScreen;
