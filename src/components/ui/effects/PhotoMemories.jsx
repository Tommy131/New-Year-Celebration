import React, { useState, useEffect, useCallback, useRef } from 'react';
// 全局活跃照片注册表，用于防止多个组件实例同时显示同一张图
const activePhotoIds = new Set();

export const PhotoMemories = ({ photos = [], side = 'left', duration = 600 }) => {
    const [currentPhoto, setCurrentPhoto] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isClosedManually, setIsClosedManually] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(duration);
    const usedPhotoIdsRef = useRef(new Set());
    const timerRef = useRef(null);
    const durationTimerRef = useRef(null);

    // 倒计时逻辑
    useEffect(() => {
        if (duration <= 0) return;
        setTimeRemaining(duration);

        durationTimerRef.current = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(durationTimerRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (durationTimerRef.current) clearInterval(durationTimerRef.current);
        };
    }, [duration]);

    // 选择下一张照片
    const selectRandomPhoto = useCallback(() => {
        if (photos.length === 0) return null;
        const usedIds = usedPhotoIdsRef.current;

        // 过滤掉当前已在屏幕上显示的其他照片，以及本实例已显示过的照片
        let availablePhotos = photos.filter(p => !usedIds.has(p.id) && !activePhotoIds.has(p.id));

        if (availablePhotos.length === 0) {
            usedIds.clear();
            availablePhotos = photos.filter(p => !activePhotoIds.has(p.id));
        }

        if (availablePhotos.length === 0) return null;

        const selected = availablePhotos[Math.floor(Math.random() * availablePhotos.length)];
        usedIds.add(selected.id);
        return selected;
    }, [photos]);

    useEffect(() => {
        if (photos.length === 0 || isClosedManually || timeRemaining <= 0) return;

        let isActive = true;

        const startSequence = async () => {
            // 初始随机延迟，防止左右节奏由于网络原因过于一致
            await new Promise(r => { timerRef.current = setTimeout(r, Math.random() * 2000); });

            while (isActive && !isClosedManually && timeRemaining > 0) {
                const nextPhoto = selectRandomPhoto();
                if (!nextPhoto) {
                    await new Promise(r => { timerRef.current = setTimeout(r, 2000); });
                    continue;
                }

                // 注册到全局活跃列表
                activePhotoIds.add(nextPhoto.id);

                setIsImageLoaded(false);
                setCurrentPhoto(nextPhoto);

                // 超时保护
                const timeoutTimer = setTimeout(() => {
                    if (isActive && !isImageLoaded) {
                        setIsVisible(false);
                    }
                }, 10000);

                // 等待显示时间（从渲染开始计数，渲染中含动画）
                await new Promise(r => { timerRef.current = setTimeout(r, 6000); });
                clearTimeout(timeoutTimer);

                if (!isActive || isClosedManually || timeRemaining <= 0) {
                    if (nextPhoto) activePhotoIds.delete(nextPhoto.id);
                    break;
                }

                // 淡出
                setIsVisible(false);
                await new Promise(r => { timerRef.current = setTimeout(r, 1200); });

                // 卸载并释放全局 ID
                if (nextPhoto) activePhotoIds.delete(nextPhoto.id);
                setCurrentPhoto(null);

                if (!isActive || isClosedManually || timeRemaining <= 0) break;

                // 间歇
                await new Promise(r => { timerRef.current = setTimeout(r, 4000 + Math.random() * 6000); });
            }
        };

        startSequence();

        return () => {
            isActive = false;
            if (timerRef.current) clearTimeout(timerRef.current);
            // 简单清理，实际复杂场景可能需要根据 ID 精确清理，这里通过 startSequence 的 block 保证
        };
    }, [photos.length, side, selectRandomPhoto, isClosedManually, timeRemaining]);

    // Cleanup: 如果组件由于某些原因强行卸载（如路由切换），确保 ID 释放
    useEffect(() => {
        return () => {
            if (currentPhoto) activePhotoIds.delete(currentPhoto.id);
        };
    }, [currentPhoto]);

    // 当图片加载成功时触发显示
    const handleImageLoad = () => {
        setIsImageLoaded(true);
        setIsVisible(true);
    };

    if (!currentPhoto || isClosedManually || timeRemaining <= 0) return null;

    const positionClass = side === 'left' ? 'left-4 lg:left-12' : 'right-4 lg:right-12';
    const rotationClass = side === 'left' ? 'rotate-[-4deg]' : 'rotate-[4deg]';

    return (
        <div
            className={`fixed top-1/2 -translate-y-1/2 z-30 transition-all duration-1000 ${positionClass} ${isVisible && isImageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-90 translate-y-4'
                }`}
            style={{ width: 'clamp(150px, 20vw, 280px)' }}
        >
            <div
                className={`flex flex-col bg-white p-2.5 sm:p-3 shadow-2xl transform ${rotationClass} transition-transform duration-500 relative group/frame`}
                style={{
                    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                }}
            >
                {/* 关闭按钮 - 仅在鼠标悬浮或触摸时显现 */}
                <button
                    onClick={() => setIsClosedManually(true)}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg transform scale-0 group-hover/frame:scale-100 transition-transform duration-300 z-50 hover:bg-red-600 active:scale-90"
                    title="关闭照片记忆"
                >
                    <span className="text-xl font-bold leading-none">×</span>
                </button>

                <div className="relative bg-gray-100 overflow-hidden shadow-inner">
                    <img
                        src={currentPhoto.url}
                        alt="Memory"
                        className="w-full h-auto block"
                        onLoad={handleImageLoad}
                        style={{ opacity: isImageLoaded ? 1 : 0 }}
                    />
                    {!isImageLoaded && (
                        <div className="aspect-square flex items-center justify-center">
                            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}
                </div>
                <div className="py-2.5 flex items-center justify-center">
                    <span className="text-gray-800 text-sm md:text-base font-handwriting truncate px-2">
                        @{currentPhoto.username}
                    </span>
                </div>

                {/* 剩余时间进度条 (可选，增加氛围) */}
                <div className="absolute bottom-0 left-0 h-0.5 bg-yellow-500/30 transition-all duration-1000"
                    style={{ width: `${(timeRemaining / duration) * 100}%` }} />

                {/* 相纸磨砂质感微阴影 */}
                <div className="absolute inset-0 pointer-events-none border border-black/5" />
            </div>

            {/* 闪光灯特效 */}
            {isVisible && isImageLoaded && (
                <div className="absolute inset-0 bg-white animate-flash pointer-events-none z-10" />
            )}

            <style>{`
                @keyframes flash {
                    0% { opacity: 0; }
                    20% { opacity: 0.5; }
                    100% { opacity: 0; }
                }
                .animate-flash {
                    opacity: 0;
                    animation: flash 0.4s ease-out forwards;
                }
                .font-handwriting {
                    font-family: 'Brush Script MT', 'Comic Sans MS', cursive;
                    letter-spacing: 0.4px;
                }
            `}</style>
        </div>
    );
};

