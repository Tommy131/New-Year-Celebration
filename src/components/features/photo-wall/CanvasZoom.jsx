import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

export default function CanvasZoom({ children, onDraggingChange, onScaleChange, onPositionChange }) {
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const containerRef = useRef(null);
    const canvasRef = useRef(null);

    const MIN_SCALE = 0.5;
    const MAX_SCALE = 2;
    const SCALE_STEP = 0.1;

    // 处理缩放
    const handleZoom = (delta) => {
        setScale(prev => {
            const newScale = prev + delta;
            return Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
        });
    };

    // 重置视图
    const handleReset = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    // 鼠标滚轮缩放 - 使用useEffect添加非passive监听器
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleWheel = (e) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const delta = e.deltaY > 0 ? -SCALE_STEP : SCALE_STEP;
                handleZoom(delta);
            }
        };

        // 添加非passive监听器
        container.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            container.removeEventListener('wheel', handleWheel);
        };
    }, []);

    // 画布拖动（在任何缩放比例下都可用）
    const handleMouseDown = (e) => {
        // 检查是否点击在photo-wall或其子元素上
        const isPhotoWall = e.target.classList.contains('photo-wall') ||
            e.target.closest('.photo-wall');

        // 只要点击的是画布本身（非照片），就启用拖动
        if (isPhotoWall && !e.target.classList.contains('photo-item') && !e.target.closest('.photo-item')) {
            setIsDragging(true);
            setDragStart({
                x: e.clientX - position.x,
                y: e.clientY - position.y
            });
            e.preventDefault();
        }
    };

    const handleMouseMove = (e) => {
        if (isDragging) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, dragStart, position]);

    // 通知父组件拖拽状态变化
    useEffect(() => {
        if (onDraggingChange) {
            onDraggingChange(isDragging);
        }
    }, [isDragging, onDraggingChange]);

    // 通知父组件缩放状态变化
    useEffect(() => {
        if (onScaleChange) {
            onScaleChange(scale);
        }
    }, [scale, onScaleChange]);

    // 通知父组件位置状态变化
    useEffect(() => {
        if (onPositionChange) {
            onPositionChange(position);
        }
    }, [position, onPositionChange]);

    // 触摸缩放支持
    const [touchDistance, setTouchDistance] = useState(0);

    const getTouchDistance = (touches) => {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e) => {
        if (e.touches.length === 2) {
            setTouchDistance(getTouchDistance(e.touches));
        } else if (e.touches.length === 1) {
            const touch = e.touches[0];
            const isPhotoWall = touch.target.classList.contains('photo-wall') ||
                touch.target.closest('.photo-wall');

            // 只要点击的是画布本身（非照片），就启用拖动
            if (isPhotoWall && !touch.target.classList.contains('photo-item') && !touch.target.closest('.photo-item')) {
                setIsDragging(true);
                setDragStart({
                    x: touch.clientX - position.x,
                    y: touch.clientY - position.y
                });
            }
        }
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleTouchMove = (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                const newDistance = getTouchDistance(e.touches);
                const delta = (newDistance - touchDistance) * 0.01;
                handleZoom(delta);
                setTouchDistance(newDistance);
            } else if (e.touches.length === 1 && isDragging) {
                e.preventDefault();
                const touch = e.touches[0];
                setPosition({
                    x: touch.clientX - dragStart.x,
                    y: touch.clientY - dragStart.y
                });
            }
        };

        // 添加非passive监听器
        container.addEventListener('touchmove', handleTouchMove, { passive: false });
        container.addEventListener('touchend', handleTouchEnd);
        return () => {
            container.removeEventListener('touchmove', handleTouchMove);
            container.removeEventListener('touchend', handleTouchEnd);
        };
    }, [touchDistance, isDragging, dragStart, scale]);

    return (
        <div className="relative w-full h-full overflow-hidden">
            {/* 缩放控制按钮 */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30 flex flex-col gap-1.5 sm:gap-2 bg-black/40 backdrop-blur-md rounded-lg sm:rounded-xl p-1.5 sm:p-2 border border-white/10 shadow-2xl">
                <button
                    onClick={() => handleZoom(SCALE_STEP)}
                    disabled={scale >= MAX_SCALE}
                    className="p-1.5 sm:p-2 rounded-md sm:rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    title="放大 (Ctrl+滚轮)"
                >
                    <ZoomIn size={16} className="sm:w-5 sm:h-5" />
                </button>

                <button
                    onClick={() => handleZoom(-SCALE_STEP)}
                    disabled={scale <= MIN_SCALE}
                    className="p-1.5 sm:p-2 rounded-md sm:rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    title="缩小 (Ctrl+滚轮)"
                >
                    <ZoomOut size={16} className="sm:w-5 sm:h-5" />
                </button>

                <button
                    onClick={handleReset}
                    className="p-1.5 sm:p-2 rounded-md sm:rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
                    title="重置视图"
                >
                    <Maximize2 size={16} className="sm:w-5 sm:h-5" />
                </button>

                {/* 缩放比例显示 */}
                <div className="text-white text-[10px] sm:text-xs text-center font-bold mt-0.5 sm:mt-1">
                    {Math.round(scale * 100)}%
                </div>
            </div>

            {/* 画布容器 */}
            <div
                ref={containerRef}
                className="w-full h-full"
                style={{
                    cursor: isDragging ? 'grabbing' : 'grab'
                }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
            >
                <div
                    ref={canvasRef}
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                        transformOrigin: 'center center',
                        transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                        width: '100%',
                        height: '100%'
                    }}
                >
                    {children}
                </div>
            </div>

            {/* 使用提示 */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 border border-white/10 whitespace-nowrap hidden xs:block">
                <p className="text-white/80 text-[10px] sm:text-xs">
                    💡 拖动画布浏览 | Ctrl+滚轮缩放
                </p>
            </div>
        </div>
    );
}
