import React from 'react';

/**
 * 图片加载骨架屏组件
 * 用于在图片加载时显示优雅的占位动画
 */
export const ImageSkeleton = ({ className = '' }) => {
    return (
        <div className={`relative overflow-hidden bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 ${className}`}>
            {/* 闪烁动画 */}
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/40 to-transparent" />

            {/* 中心图标 */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                    {/* 脉冲圆环 */}
                    <div className="w-16 h-16 rounded-full border-4 border-gray-300 animate-pulse" />

                    {/* 旋转加载器 */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
        </div>
    );
};
