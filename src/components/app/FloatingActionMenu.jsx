import React, { useState, useRef, useEffect } from 'react';
import { ShieldAlert, Settings, Plus, X as CloseIcon, Move } from 'lucide-react';

export const FloatingActionMenu = ({ isAdmin, onOpenAdmin, onOpenTest }) => {
    const [isFabOpen, setIsFabOpen] = useState(false);
    const [position, setPosition] = useState(() => {
        // 从localStorage恢复位置，或使用默认位置
        const saved = localStorage.getItem('fab-position');
        return saved ? JSON.parse(saved) : { x: window.innerWidth - 100, y: window.innerHeight - 100 };
    });
    const [isDragging, setIsDragging] = useState(false);
    const dragRef = useRef(null);
    const dragStartPos = useRef({ x: 0, y: 0 });

    const handleAdminClick = () => {
        onOpenAdmin();
        setIsFabOpen(false);
    };

    const handleTestClick = () => {
        onOpenTest();
        setIsFabOpen(false);
    };

    // 开始拖动
    const handleDragStart = (e) => {
        // 阻止点击事件
        e.stopPropagation();

        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;

        setIsDragging(true);
        dragStartPos.current = {
            x: clientX - position.x,
            y: clientY - position.y
        };
    };

    // 拖动中
    const handleDragMove = (e) => {
        if (!isDragging) return;

        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;

        const newX = clientX - dragStartPos.current.x;
        const newY = clientY - dragStartPos.current.y;

        // 限制在窗口范围内
        const maxX = window.innerWidth - 80;
        const maxY = window.innerHeight - 80;

        setPosition({
            x: Math.max(0, Math.min(newX, maxX)),
            y: Math.max(0, Math.min(newY, maxY))
        });
    };

    // 结束拖动
    const handleDragEnd = () => {
        if (isDragging) {
            setIsDragging(false);
            // 保存位置到localStorage
            localStorage.setItem('fab-position', JSON.stringify(position));
        }
    };

    // 添加全局事件监听
    useEffect(() => {
        if (isDragging) {
            const handleMove = (e) => handleDragMove(e);
            const handleEnd = () => handleDragEnd();

            window.addEventListener('mousemove', handleMove);
            window.addEventListener('mouseup', handleEnd);
            window.addEventListener('touchmove', handleMove);
            window.addEventListener('touchend', handleEnd);

            return () => {
                window.removeEventListener('mousemove', handleMove);
                window.removeEventListener('mouseup', handleEnd);
                window.removeEventListener('touchmove', handleMove);
                window.removeEventListener('touchend', handleEnd);
            };
        }
    }, [isDragging, position]);

    // 窗口大小变化时调整位置
    useEffect(() => {
        const handleResize = () => {
            const maxX = window.innerWidth - 80;
            const maxY = window.innerHeight - 80;

            setPosition(prev => ({
                x: Math.min(prev.x, maxX),
                y: Math.min(prev.y, maxY)
            }));
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div
            ref={dragRef}
            className="fixed z-[60] flex flex-col items-end gap-3"
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                cursor: isDragging ? 'grabbing' : 'grab'
            }}
        >
            {isFabOpen && (
                <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {isAdmin && (
                        <div className="flex items-center gap-3 group">
                            <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">管理后台</span>
                            <button
                                onClick={handleAdminClick}
                                className="bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-yellow-400/50"
                            >
                                <ShieldAlert className="w-6 h-6" />
                            </button>
                        </div>
                    )}

                    {isAdmin && (
                        <div className="flex items-center gap-3 group">
                            <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">控制面板</span>
                            <button
                                onClick={handleTestClick}
                                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-white/30"
                            >
                                <Settings className="w-6 h-6" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            <button
                onMouseDown={handleDragStart}
                onTouchStart={handleDragStart}
                onClick={(e) => {
                    // 如果刚拖动过，不触发点击
                    if (!isDragging) {
                        setIsFabOpen(!isFabOpen);
                    }
                }}
                className={`p-5 rounded-[2rem] shadow-2xl transition-all transform hover:scale-110 active:scale-95 border border-white/30 backdrop-blur-md relative group ${isDragging ? '' : 'animate-fab-float'
                    } ${isFabOpen
                        ? 'bg-red-500 hover:bg-red-600 text-white rotate-45'
                        : 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 text-white ring-4 ring-white/10'
                    }`}
                style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            >
                {/* Dynamic Ping Glow */}
                {!isFabOpen && !isDragging && (
                    <div className="absolute inset-0 rounded-[2rem] bg-pink-500/50 animate-ping opacity-75" />
                )}

                <div className="relative z-10">
                    {isFabOpen ? (
                        <CloseIcon className="w-8 h-8" />
                    ) : (
                        <div className="flex items-center gap-2">
                            <Plus className="w-10 h-10" />
                        </div>
                    )}
                </div>

                {/* Tooltip hint on hover */}
                {!isFabOpen && !isDragging && (
                    <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 pointer-events-none">
                        拖动调整位置 • 点击展开 ✨
                    </div>
                )}

                {/* 拖动提示图标 */}
                {!isFabOpen && (
                    <div className="absolute -top-1 -right-1 bg-blue-500 rounded-full p-1 opacity-70">
                        <Move className="w-3 h-3" />
                    </div>
                )}
            </button>
        </div>
    );
};
