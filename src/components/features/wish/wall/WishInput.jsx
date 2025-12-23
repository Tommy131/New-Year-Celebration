import React, { memo } from 'react';
import { Heart, Lock } from 'lucide-react';
import { Button } from '../../../ui/common';
import { cn } from '../../../../utils/classNames';

const WishInput = ({
    wishInput,
    setWishInput,
    onSend,
    hasWished
}) => {
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            onSend();
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2">
                <div className="flex-1 relative">
                    <input
                        value={wishInput}
                        onChange={(e) => setWishInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        disabled={hasWished}
                        placeholder={hasWished ? "您的愿望已升入星空 ✨" : "在此写下你的新年期许..."}
                        className={`w-full px-4 py-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl focus:outline-none text-white placeholder-white/20 text-sm transition-all ${hasWished
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:border-pink-500/50 focus:border-pink-500/80'
                            }`}
                        maxLength={200}
                    />
                    {/* Character count */}
                    {!hasWished && wishInput && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-white/30">
                            {wishInput.length}/200
                        </div>
                    )}
                </div>
                <Button
                    onClick={onSend}
                    disabled={hasWished || !wishInput.trim()}
                    variant={hasWished || !wishInput.trim() ? 'secondary' : 'primary'}
                    className={cn(
                        'px-5',
                        !hasWished && wishInput.trim() && 'bg-gradient-to-r from-pink-500 to-rose-600'
                    )}
                >
                    {hasWished ? (
                        <>
                            <Lock className="w-4 h-4" />
                            <span className="hidden sm:inline">已许愿</span>
                        </>
                    ) : (
                        <>
                            <Heart className="w-4 h-4" />
                            <span>许愿</span>
                        </>
                    )}
                </Button>
            </div>

            {/* Hint text */}
            {!hasWished && (
                <div className="text-xs text-white/50 text-center">
                    Ctrl/Cmd + Enter 快捷发送 • 每人仅可许愿一次
                </div>
            )}
        </div>
    );
};

export default memo(WishInput);
