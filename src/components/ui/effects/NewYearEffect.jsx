import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, Star, Gift, Crown, Rocket } from 'lucide-react';
import '../../../styles/NewYearEffect.css';

const EMOJI_LIST = ['🏮', '🧨', '🧧', '🎉', '🎊', '✨', '🐲', '🐉', '💰', '🍊', '🎆', '🥂'];

export const NewYearEffect = ({ onComplete }) => {
    const [showMainText, setShowMainText] = useState(false);
    const [showSubText, setShowSubText] = useState(false);
    const [showFireworks, setShowFireworks] = useState(false);
    const [emojis, setEmojis] = useState([]);

    // Use Ref to keep track of current emojis for the interval cleanup
    const emojisRef = useRef([]);

    useEffect(() => {
        // Stage 1: Text animations
        const timer1 = setTimeout(() => setShowMainText(true), 500);
        const timer2 = setTimeout(() => setShowSubText(true), 1500);
        const timer3 = setTimeout(() => setShowFireworks(true), 1000);

        // Continuous Spawning System for Emojis
        const spawnEmoji = () => {
            const id = Math.random().toString(36).substr(2, 9);
            const duration = 4 + Math.random() * 4;

            const newEmoji = {
                id,
                text: EMOJI_LIST[Math.floor(Math.random() * EMOJI_LIST.length)],
                left: Math.random() * 100,
                duration,
                size: 20 + Math.random() * 30,
                rotation: Math.random() * 360
            };

            setEmojis(prev => {
                const updated = [...prev, newEmoji];
                // Keep the array size manageable
                if (updated.length > 60) return updated.slice(-60);
                return updated;
            });

            // Cleanup this specific emoji after its duration
            setTimeout(() => {
                setEmojis(prev => prev.filter(e => e.id !== id));
            }, duration * 1000);
        };

        // Initial burst
        for (let i = 0; i < 20; i++) {
            setTimeout(spawnEmoji, Math.random() * 2000);
        }

        // Constant stream
        const interval = setInterval(spawnEmoji, 300);

        // Auto complete after 20 seconds if not closed
        const timer4 = setTimeout(() => {
            if (onComplete) onComplete();
        }, 20000);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
            clearTimeout(timer3);
            clearTimeout(timer4);
            clearInterval(interval);
        };
    }, [onComplete]);

    return (
        <div className="new-year-overlay fixed inset-0 z-[10000] flex flex-col items-center justify-center overflow-hidden pointer-events-none">
            {/* Dynamic Background */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <div className="absolute inset-0 bg-gradient-to-t from-red-600/20 via-orange-500/10 to-transparent animate-pulse" />

            {/* Continuous Stream of Falling Emojis */}
            {emojis.map(emoji => (
                <div
                    key={emoji.id}
                    className="absolute top-[-50px] animate-emoji-fall-once"
                    style={{
                        left: `${emoji.left}%`,
                        animationDuration: `${emoji.duration}s`,
                        fontSize: `${emoji.size}px`,
                        transform: `rotate(${emoji.rotation}deg)`
                    }}
                >
                    {emoji.text}
                </div>
            ))}

            {/* Main Text Area */}
            <div className="relative z-10 flex flex-col items-center text-center">
                {showMainText && (
                    <div className="animate-ny-text-enter">
                        <h1 className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-500 to-orange-600 drop-shadow-[0_0_30px_rgba(234,179,8,0.5)] tracking-tighter italic">
                            2026
                        </h1>
                        <div className="text-5xl md:text-7xl font-bold text-white mt-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.5)] flex items-center gap-4">
                            🏮 新年快乐 🏮
                        </div>
                    </div>
                )}

                {showSubText && (
                    <div className="mt-8 animate-fade-in text-2xl md:text-3xl font-medium text-yellow-200/90 tracking-[0.2em] flex flex-col gap-2">
                        <p>HAPPY NEW YEAR</p>
                        <p className="text-sm tracking-widest text-white/40">愿你在新的一年里，万事如意，岁岁平安</p>
                    </div>
                )}

                {/* Decorative Icons */}
                <div className="mt-12 flex gap-8">
                    <div className="animate-bounce-slow">
                        <Crown className="w-12 h-12 text-yellow-400 drop-shadow-lg" />
                    </div>
                    <div className="animate-bounce-slow" style={{ animationDelay: '0.2s' }}>
                        <Sparkles className="w-12 h-12 text-pink-400 drop-shadow-lg" />
                    </div>
                    <div className="animate-bounce-slow" style={{ animationDelay: '0.4s' }}>
                        <Star className="w-12 h-12 text-blue-400 drop-shadow-lg" fill="currentColor" />
                    </div>
                </div>
            </div>

            {/* Fireworks Background Layer */}
            {showFireworks && (
                <div className="absolute inset-0 pointer-events-none">
                    <div className="firework-burst absolute top-[20%] left-[20%] text-yellow-500" />
                    <div className="firework-burst absolute top-[10%] right-[30%] text-pink-500" style={{ animationDelay: '0.5s' }} />
                    <div className="firework-burst absolute top-[40%] right-[10%] text-blue-500" style={{ animationDelay: '1.2s' }} />
                </div>
            )}

            {/* Manual Close Button */}
            <button
                onClick={onComplete}
                className="absolute bottom-20 z-20 pointer-events-auto bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-8 py-3 rounded-full font-bold transition-all hover:scale-110 active:scale-95 group"
            >
                <span className="flex items-center gap-2">
                    进入新的一年 <Rocket className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </span>
            </button>

            {/* Side Lighting */}
            <div className="absolute inset-0 border-[10px] border-yellow-500/20 animate-pulse-slow pointer-events-none" />
        </div>
    );
};
