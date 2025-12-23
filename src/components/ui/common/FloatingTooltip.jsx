import React from 'react';
import { X } from 'lucide-react';

/**
 * FloatingTooltip - 通用浮动提示气泡组件
 * 可用于引导新用户或显示重要提示
 */
export const FloatingTooltip = ({
    message,
    onClose,
    position = 'bottom',
    className = ''
}) => {
    return (
        <div
            className={`absolute z-50 ${className}`}
            style={{
                animation: 'fadeInBounce 0.6s ease-out, bounce 2s infinite 1s'
            }}
        >
            <div className="relative bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-3 rounded-xl shadow-2xl border border-white/30 backdrop-blur-md min-w-[200px] max-w-sm">
                {/* 箭头 */}
                {position === 'bottom' && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-8 border-b-pink-500" />
                )}
                {position === 'top' && (
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-purple-600" />
                )}

                {/* 内容 */}
                <div className="flex items-start gap-3">
                    <span className="text-sm font-medium flex-1 leading-relaxed whitespace-normal break-words">
                        {message}
                    </span>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors flex-shrink-0 mt-0.5"
                        aria-label="关闭提示"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* 闪烁光效 */}
                <div className="absolute inset-0 rounded-xl bg-white/20 animate-pulse opacity-30 pointer-events-none" />
            </div>

            <style>{`
                @keyframes fadeInBounce {
                    0% { opacity: 0; transform: translateY(-10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }

                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
            `}</style>
        </div>
    );
};
