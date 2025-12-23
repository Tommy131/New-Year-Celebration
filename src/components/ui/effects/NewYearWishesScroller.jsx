import React, { useState, useEffect } from 'react';

/**
 * NewYearWishesScroller - 新年祝福滚动组件
 * 跨年后一小时内，以炫酷方式滚动播放新年祝福
 */
export const NewYearWishesScroller = ({ wishes = [] }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    // 每5秒切换一条祝福
    useEffect(() => {
        if (wishes.length === 0) return;

        const interval = setInterval(() => {
            setIsVisible(false);

            setTimeout(() => {
                setCurrentIndex((prev) => (prev + 1) % wishes.length);
                setIsVisible(true);
            }, 500); // 淡出后再切换
        }, 5000);

        return () => clearInterval(interval);
    }, [wishes.length]);

    if (wishes.length === 0) return null;

    const currentWish = wishes[currentIndex];

    return (
        <div className="relative overflow-hidden bg-gradient-to-r from-red-500/20 via-pink-500/20 to-purple-500/20 backdrop-blur-md border border-white/10 rounded-2xl p-4 mb-4">
            {/* 背景动画 */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />

            {/* 祝福内容 */}
            <div
                className={`relative z-10 transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
                    }`}
            >
                <div className="flex items-center gap-3">
                    {/* 装饰图标 */}
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                        <span className="text-2xl">🎊</span>
                    </div>

                    {/* 祝福文字 */}
                    <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-lg truncate">
                            {currentWish.text}
                        </p>
                        <p className="text-white/60 text-sm">
                            来自 <span className="text-white/80 font-medium" style={{ color: currentWish.color }}>{currentWish.user}</span>
                        </p>
                    </div>

                    {/* 进度指示器 */}
                    <div className="flex-shrink-0 text-white/40 text-xs">
                        {currentIndex + 1} / {wishes.length}
                    </div>
                </div>
            </div>

            {/* 闪烁星星装饰 */}
            <div className="absolute top-2 right-2 text-yellow-300 animate-ping opacity-75">✨</div>
            <div className="absolute bottom-2 left-2 text-pink-300 animate-ping opacity-75" style={{ animationDelay: '0.5s' }}>💫</div>

            <style>{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }

                .animate-shimmer {
                    animation: shimmer 3s infinite;
                }
            `}</style>
        </div>
    );
};
