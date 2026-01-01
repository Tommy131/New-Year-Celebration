
import React, { useEffect, useRef, useState } from 'react';

// Fake Error Popup Subcomponent
const FakeErrorPopup = ({ id, x, y, title, message, onRemove }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onRemove(id);
        }, 3000 + Math.random() * 2000); // Disappear after 3-5 seconds
        return () => clearTimeout(timer);
    }, [id, onRemove]);

    return (
        <div
            className="fixed z-50 bg-[#c0c0c0] border-t-2 border-l-2 border-white border-b-2 border-r-2 border-gray-800 shadow-[4px_4px_0_rgba(0,0,0,0.5)] w-72 font-sans select-none pointer-events-none animate-in fade-in zoom-in duration-200"
            style={{ left: x, top: y }}
        >
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-1 py-0.5 flex items-center justify-between text-xs font-bold font-tahoma">
                <span className="truncate pr-2">{title}</span>
                <div className="flex gap-1">
                    <button className="bg-[#c0c0c0] text-black w-4 h-4 flex items-center justify-center border border-white border-b-gray-800 border-r-gray-800 text-[10px] leading-none active:border-gray-800 active:border-b-white active:border-r-white">_</button>
                    <button className="bg-[#c0c0c0] text-black w-4 h-4 flex items-center justify-center border border-white border-b-gray-800 border-r-gray-800 text-[10px] leading-none active:border-gray-800 active:border-b-white active:border-r-white">X</button>
                </div>
            </div>
            <div className="p-4 flex items-start gap-3">
                <div className="text-red-600 text-3xl">🚫</div>
                <div className="text-black text-xs leading-relaxed">
                    {message}
                    <br />
                    <span className="text-gray-500 mt-2 block font-mono">Error Code: 0x{Math.floor(Math.random() * 16777215).toString(16).toUpperCase()}</span>
                </div>
            </div>
            <div className="p-2 flex justify-center gap-2">
                <div className="bg-[#c0c0c0] border-t border-l border-white border-b border-r border-gray-800 px-6 py-1 text-xs text-black active:border-gray-800 active:border-b-white active:border-r-white shadow-[1px_1px_0_black]">Abort</div>
                <div className="bg-[#c0c0c0] border-t border-l border-white border-b border-r border-gray-800 px-6 py-1 text-xs text-black active:border-gray-800 active:border-b-white active:border-r-white shadow-[1px_1px_0_black]">Retry</div>
                <div className="bg-[#c0c0c0] border-t border-l border-white border-b border-r border-gray-800 px-6 py-1 text-xs text-black active:border-gray-800 active:border-b-white active:border-r-white shadow-[1px_1px_0_black] font-bold">Ignore</div>
            </div>
        </div>
    );
};

const ERROR_MESSAGES = [
    { title: "System Error", message: "Time synchronization failed. Reality buffer overflow." },
    { title: "Critical Warning", message: "Unauthorized temporal displacement detected in sector 7." },
    { title: "Security Alert", message: "Protocol Zero initiated. Firewall breached by external entity." },
    { title: "Memory Leak", message: "Instruction at 0x00000000 referenced memory at 0x00000000. The memory could not be 'read'." },
    { title: "Connection Lost", message: "Establishing quantum link to Year +1... Connection timed out." },
    { title: "Virus Detected", message: "Trojan.TimeEater.32 found in system32/drivers/clock.sys" },
    { title: "Kernel Panic", message: "Fatal exception 0E has occurred at 0028:C0034B23. The current application will be terminated." }
];

const SCROLLING_CODE = `
// System Kernel Initialization
import { Chronos, TimeStream } from '@universe/time';
import { Reality } from '@universe/physics';

class CountdownController extends SystemProcess {
    constructor() {
        super('PROTOCOL_ZERO');
        this.target = new Date('2026-01-01T00:00:00Z');
        this.entropy = 0;
    }

    async initiateSequence() {
        console.log("Starting final sequence...");
        await this.checkIntegrity();

        while (Date.now() < this.target) {
            this.syncTime();
            this.renderFrame();

            if (this.detectBreach()) {
                this.triggerAlarm();
            }
        }

        return this.celebrate();
    }

    syncTime() {
        const atom = navigator.atomicClock.read();
        this.offset = atom - Date.now();
        // Adjust for relativity
        this.offset += Reality.gravitationalDilation();
    }
}

// Loading modules...
// [OK] Physics Engine
// [OK] Time Dilation
// [OK] User Interface
// [WARNING] Insufficient Memory for 2026
// Allocating virtual swap...

function renderMatrix() {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    // ... rendering magic ...
}

export default new CountdownController();
// End of file
// Hex dump: 4A 61 6E 20 31 73 74
`;

/**
 * HackerCountdown Component
 *
 * Displays a 24-hour countdown in a "hacker" style.
 * - Background: Fullscreen Matrix Rain.
 * - Countdown Box: Real code scrolling background.
 * - Popups: Random fake error messages.
 */
export const HackerCountdown = ({ targetDate, showTimer = true }) => {
    const canvasRef = useRef(null);
    const [timeLeft, setTimeLeft] = useState('');
    const [yearProgress, setYearProgress] = useState(0);
    const [popups, setPopups] = useState([]);

    const rafRef = useRef(null);

    // Matrix Rain Effect (Full Screen Fixed)
    useEffect(() => {
        if (!showTimer) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const fontSize = 14;
        const columns = Math.floor(window.innerWidth / fontSize);
        const drops = new Array(columns).fill(1);
        const chars = "01010101ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%^&*";

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const draw = () => {
            if (!ctx) return;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = '#0F0';
            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);

                if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        };

        const interval = setInterval(draw, 33);
        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', resize);
        };
    }, [showTimer]);

    // Fix: Use useCallback to ensure the function reference remains stable across re-renders
    // caused by the timer. Otherwise, the child component's useEffect cleanup runs every frame,
    // cancelling the timeout endlessly.
    const removePopup = React.useCallback((id) => {
        setPopups(prev => prev.filter(p => p.id !== id));
    }, []);

    // Popup Logic
    useEffect(() => {
        if (!showTimer) {
            setPopups([]);
            return;
        }

        const spawnPopup = () => {
            // 40% chance every 2 seconds to spawn a popup, max 5 on screen
            if (Math.random() > 0.6 && popups.length < 5) {
                const id = Date.now() + Math.random();
                const msg = ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];

                // Random position logic:
                // X: 5% to 80% of width (keep away from extreme edges)
                // Y: 5% to 50% of height (Keep in TOP HALF to avoid covering chat at bottom)
                const x = window.innerWidth * 0.05 + Math.random() * (window.innerWidth * 0.75);
                const y = window.innerHeight * 0.05 + Math.random() * (window.innerHeight * 0.45);

                setPopups(prev => [...prev, { id, x, y, ...msg }]);
            }
        };

        const interval = setInterval(spawnPopup, 2000);
        return () => clearInterval(interval);
    }, [showTimer, popups.length]);

    // Timer Logic
    useEffect(() => {
        const updateTimer = () => {
            const now = new Date();
            const diff = targetDate - now;

            if (diff <= 0) {
                setTimeLeft('00:00:00.000');
                setYearProgress(100);
                return;
            }

            const h = Math.floor(diff / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);
            const ms = diff % 1000;

            const hStr = h.toString().padStart(2, '0');
            const mStr = m.toString().padStart(2, '0');
            const sStr = s.toString().padStart(2, '0');
            const msStr = ms.toString().padStart(3, '0');

            setTimeLeft(`${hStr}:${mStr}:${sStr}.${msStr}`);

            // Year Progress
            const currentYear = now.getFullYear();
            const startOfYear = new Date(currentYear, 0, 1).getTime();
            const totalYearMs = targetDate.getTime() - startOfYear;
            const elapsed = now.getTime() - startOfYear;
            const progress = (elapsed / totalYearMs) * 100;

            setYearProgress(Math.min(100, Math.max(0, progress)));

            rafRef.current = requestAnimationFrame(updateTimer);
        };

        rafRef.current = requestAnimationFrame(updateTimer);
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [targetDate]);

    return (
        <div className={`relative w-full ${showTimer ? '' : 'mt-4'} transition-all`}>
            {/* Fullscreen Matrix Rain Background */}
            {showTimer && (
                <canvas
                    ref={canvasRef}
                    className="fixed inset-0 w-full h-full opacity-40 pointer-events-none z-0"
                    style={{ background: 'black' }}
                />
            )}

            {/* Random Error Popups */}
            {showTimer && popups.map(p => (
                <FakeErrorPopup key={p.id} {...p} onRemove={removePopup} />
            ))}

            {/* Main Content Container */}
            <div className={`relative z-10 w-full max-w-5xl mx-auto overflow-hidden rounded-lg ${showTimer ? 'bg-black/90 border-2 border-green-500/50 p-8 my-8 shadow-[0_0_50px_rgba(0,255,0,0.4)]' : ''}`}>

                {/* Scrolling Code Background (Inside the Container) */}
                {/* Increased Opacity from 20 to 40 for better visibility */}
                {showTimer && (
                    <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden select-none">
                        <div className="animate-scroll-y text-green-500/90 font-mono text-xs whitespace-pre p-4 leading-relaxed mix-blend-screen">
                            {Array(20).fill(SCROLLING_CODE).join('\n')}
                        </div>
                    </div>
                )}

                <div className="relative flex flex-col items-center justify-center space-y-10 font-mono z-20">
                    {/* Header */}
                    {showTimer && (
                        <div className="flex flex-col items-center space-y-2">
                            <div className="text-red-500 font-bold bg-red-500/10 px-4 py-1 rounded border border-red-500/30 animate-pulse text-sm">
                                ⚠ FINAL WARNING: TEMPORAL ANOMALY DETECTED
                            </div>
                            <div className="text-green-500 text-sm md:text-base tracking-[0.5em] animate-pulse uppercase">
                                System Breach: Final Sequence
                            </div>
                        </div>
                    )}

                    {/* Timer Display */}
                    {showTimer && (
                        <div className="relative p-6 md:p-10 bg-black/40 rounded-xl border border-green-500/20 backdrop-blur-sm">
                            <div className="text-4xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-green-300 to-green-600 drop-shadow-[0_0_15px_rgba(0,255,0,0.8)] tracking-widest tabular-nums font-mono relative z-10">
                                {timeLeft}
                            </div>

                            {/* Glitch/Shadow Layers */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-4xl md:text-7xl lg:text-8xl font-black text-red-500/20 tracking-widest tabular-nums animate-ping duration-[2000ms] opacity-20 select-none">
                                    {timeLeft}
                                </div>
                            </div>
                            <div className="absolute top-0 left-0 w-full h-1 bg-green-500/50 animate-scanline" />
                        </div>
                    )}

                    {/* Progress Bar Container - Always Visible */}
                    <div className="w-full max-w-3xl space-y-2">
                        <div className="flex justify-between text-xs md:text-sm text-green-400/80 uppercase tracking-widest font-bold">
                            <span>System Loading...</span>
                            <span>{yearProgress.toFixed(7)}%</span>
                        </div>

                        <div className="relative h-6 w-full bg-gray-900 rounded-sm overflow-hidden border border-green-500/50 shadow-[0_0_10px_rgba(0,255,0,0.2)]">
                            {/* Detailed Grid Background */}
                            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_98%,rgba(0,255,0,0.2)_99%),linear-gradient(transparent_90%,rgba(0,255,0,0.2)_99%)] bg-[size:20px_20px]" />

                            {/* Progress Fill */}
                            <div
                                className="absolute top-0 left-0 h-full bg-gradient-to-r from-green-800 via-green-500 to-green-400 shadow-[0_0_20px_rgba(0,255,0,0.6)] relative overflow-hidden"
                                style={{ width: `${yearProgress}%` }}
                            >
                                {/* Striped Hazard Pattern on the bar */}
                                <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(0,0,0,0.1)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.1)_50%,rgba(0,0,0,0.1)_75%,transparent_75%,transparent)] bg-[size:20px_20px] animate-[slide_1s_linear_infinite]" />
                                <div className="absolute top-0 right-0 w-1 h-full bg-white blur-[1px] animate-pulse" />
                            </div>
                        </div>

                        <div className="flex justify-between text-[10px] md:text-xs text-green-500/50 pt-1 font-mono">
                            <span>PID: {Math.floor(Math.random() * 9000) + 1000}</span>
                            <span>TARGET: JAN 01 {targetDate.getFullYear()}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* CSS for animations that might not be in Tailwind Config */}
            <style jsx>{`
                @keyframes scroll-y {
                    0% { transform: translateY(0); }
                    100% { transform: translateY(-50%); }
                }
                .animate-scroll-y {
                    animation: scroll-y 60s linear infinite;
                }
                @keyframes scanline {
                    0% { top: 0%; opacity: 0; }
                    50% { opacity: 1; }
                    100% { top: 100%; opacity: 0; }
                }
                .animate-scanline {
                    animation: scanline 3s linear infinite;
                }
                @keyframes slide {
                    0% { background-position: 0 0; }
                    100% { background-position: 20px 20px; }
                }
            `}</style>
        </div>
    );
};
