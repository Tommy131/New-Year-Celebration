import React, { useState, useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import { soundManager } from '../../../services/soundManager';

/**
 * AudioUnlockPrompt Component
 * Detects if audio is blocked by the browser and prompts user for interaction.
 */
export const AudioUnlockPrompt = () => {
    const [isBlocked, setIsBlocked] = useState(false);

    useEffect(() => {
        // Initial check: if already unlocked, do nothing
        if (soundManager.isUnlocked) return;

        // Listener for the global unlock event in soundManager
        // Since soundManager.isUnlocked is a simple property,
        // we check regularly or when any audio plays
        const checkInterval = setInterval(() => {
            if (soundManager.isUnlocked) {
                setIsBlocked(false);
                return;
            }

            // 如果 SoundManager 标记了当前音频由于权限被拦截
            if (soundManager.isAudioBlocked) {
                setIsBlocked(true);
            } else {
                setIsBlocked(false);
            }
        }, 500);

        // Also detect generic NotAllowedError via a monkey patch or specific flag if needed
        // For now, soundManager already sets lastFailedNewYear

        return () => clearInterval(checkInterval);
    }, []);

    if (!isBlocked) return null;

    const handleManualUnlock = () => {
        soundManager.unlockAudio();
    };

    return (
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center cursor-pointer"
            onClick={handleManualUnlock}
            onTouchStart={handleManualUnlock}
        >
            {/* 全局背景遮罩 - 增强沉浸感，引导用户点击 */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in pointer-events-auto" />

            <div
                className="relative z-10 flex flex-col items-center animate-bounce-slow pointer-events-auto"
                style={{ marginTop: '100px' }}
            >
                <div className="bg-white/10 backdrop-blur-2xl border border-white/20 px-10 py-6 rounded-[40px] flex items-center gap-6 shadow-[0_0_80px_rgba(0,0,0,0.6)]">
                    <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse shadow-[0_0_30px_rgba(234,179,8,0.4)]">
                        <Volume2 className="w-8 h-8 text-black" />
                    </div>
                    <div className="text-left text-nowrap">
                        <p className="text-white text-xl font-black tracking-wide">点击屏幕开启沉浸音效</p>
                        <p className="text-white/60 text-sm mt-1 font-medium">检测到浏览器静音保护，点击即刻解锁场景音乐 ✨</p>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fadeIn 0.8s ease-out forwards;
                }
                @keyframes bounceSlow {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-15px); }
                }
                .animate-bounce-slow {
                    animation: bounceSlow 3s infinite ease-in-out;
                }
            `}</style>
        </div>
    );
};
