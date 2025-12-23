import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

// 全局活跃照片注册表，用于防止多个组件实例同时显示同一张图
const activePhotoIds = new Set();

export const PhotoMemories = ({ photos = [], side = 'left', duration = 600 }) => {
    const [currentPhoto, setCurrentPhoto] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isClosedManually, setIsClosedManually] = useState(false);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(duration);

    const usedPhotoIdsRef = useRef(new Set());
    const timerRef = useRef(null);
    const durationTimerRef = useRef(null);
    const timeRemainingRef = useRef(duration);
    const isClosedManuallyRef = useRef(false);
    const showExitConfirmRef = useRef(false);

    // 同步 Refs
    useEffect(() => { timeRemainingRef.current = timeRemaining; }, [timeRemaining]);
    useEffect(() => { isClosedManuallyRef.current = isClosedManually; }, [isClosedManually]);
    useEffect(() => { showExitConfirmRef.current = showExitConfirm; }, [showExitConfirm]);

    // 使用 ref 追踪加载状态，避免循环依赖
    const loadStatusRef = useRef({ loaded: false, id: null });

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
        if (photos.length === 0) return;

        let isActive = true;

        const startSequence = async () => {
            // 初始随机延迟，错开左/右侧或者不同客户端的节奏
            await new Promise(r => { timerRef.current = setTimeout(r, Math.random() * 2000); });

            while (isActive && !isClosedManuallyRef.current && timeRemainingRef.current > 0) {
                // 如果弹窗打开，则暂停循环
                if (showExitConfirmRef.current) {
                    await new Promise(r => { timerRef.current = setTimeout(r, 500); });
                    continue;
                }

                const nextPhoto = selectRandomPhoto();
                if (!nextPhoto) {
                    await new Promise(r => { timerRef.current = setTimeout(r, 2000); });
                    continue;
                }

                // --- 1. 准备阶段 ---
                loadStatusRef.current = { loaded: false, id: nextPhoto.id };
                setIsImageLoaded(false);
                setIsVisible(false); // 确保初始是隐藏的
                setCurrentPhoto(nextPhoto);
                activePhotoIds.add(nextPhoto.id);

                // --- 2. 加载阶段 ---
                // 等待图片加载完成，最长等待 10s
                let waitCount = 0;
                while (isActive && !loadStatusRef.current.loaded && waitCount < 100) {
                    await new Promise(r => setTimeout(r, 100)); // 检查间隔
                    waitCount++;
                }

                if (!isActive || isClosedManuallyRef.current) {
                    activePhotoIds.delete(nextPhoto.id);
                    break;
                }

                // --- 3. 展示阶段 (淡入) ---
                // 图片加载成功且标记为可见，CSS 会处理淡入
                setIsVisible(true);
                // 展示时间 (6秒)
                await new Promise(r => { timerRef.current = setTimeout(r, 6000); });

                // --- 4. 消失阶段 (淡出) ---
                setIsVisible(false);
                // ！！！强制等待淡出动画完成 (与 CSS transition duration 1000ms 匹配，预留一点缓冲)
                await new Promise(r => { timerRef.current = setTimeout(r, 1200); });

                // --- 5. 清理阶段 ---
                activePhotoIds.delete(nextPhoto.id);
                setCurrentPhoto(null); // 图片消失后才卸载 DOM
                setIsImageLoaded(false);

                if (!isActive || isClosedManuallyRef.current || timeRemainingRef.current <= 0) break;

                // --- 6. 间歇阶段 ---
                // 确保有足够的空白期，让用户感知到切换
                await new Promise(r => { timerRef.current = setTimeout(r, 3000 + Math.random() * 2000); });
            }
        };

        startSequence();

        return () => {
            isActive = false;
            if (timerRef.current) clearTimeout(timerRef.current);
            if (loadStatusRef.current.id) {
                activePhotoIds.delete(loadStatusRef.current.id);
            }
        };
    }, [photos.length, side, selectRandomPhoto]);

    const handleImageLoad = () => {
        setIsImageLoaded(true);
        loadStatusRef.current.loaded = true;
    };

    if (!currentPhoto || isClosedManually || timeRemaining <= 0) return null;

    const positionClass = side === 'left'
        ? 'left-4 lg:left-12 max-md:left-1/2 max-md:-translate-x-1/2'
        : 'right-4 lg:right-12 max-md:hidden';

    const rotationClass = side === 'left' ? 'rotate-[-4deg]' : 'rotate-[4deg]';

    return (
        <>
            <div
                className={`fixed top-1/2 z-[80] transition-all duration-1000 ease-in-out cursor-pointer ${positionClass} ${isVisible && isImageLoaded
                    ? 'opacity-100 scale-100 -translate-y-1/2'
                    : 'opacity-0 scale-90 -translate-y-[calc(50%-2rem)]'
                    }`}
                style={{ width: 'clamp(180px, 25vw, 320px)' }}
                onClick={() => setShowExitConfirm(true)}
            >
                <div
                    className={`flex flex-col bg-white p-3 sm:p-4 shadow-2xl transform ${rotationClass} transition-transform duration-500 relative group/frame border-8 border-white`}
                    style={{
                        boxShadow: '0 30px 70px rgba(0,0,0,0.4)',
                    }}
                >
                    <div className="absolute -top-4 -right-4 w-9 h-9 bg-black/80 text-white rounded-full flex items-center justify-center shadow-lg transform scale-0 group-hover/frame:scale-100 transition-transform duration-300 z-50 border-2 border-white/20">
                        <span className="text-xl font-bold leading-none">?</span>
                    </div>

                    <div className="relative bg-gray-100 overflow-hidden shadow-inner aspect-[4/5]">
                        <img
                            src={currentPhoto.url}
                            alt="Memory"
                            className="w-full h-full object-cover block"
                            onLoad={handleImageLoad}
                            style={{ opacity: isImageLoaded ? 1 : 0 }}
                        />
                        {!isImageLoaded && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        )}
                    </div>

                    <div className="py-3 flex items-center justify-center">
                        <span className="text-gray-800 text-sm md:text-base font-handwriting truncate px-2">
                            @{currentPhoto.username}
                        </span>
                    </div>
                </div>

                {/* 闪光灯特效 */}
                {isVisible && isImageLoaded && (
                    <div className="absolute inset-0 bg-white animate-flash pointer-events-none z-10" />
                )}
            </div>

            <Modal
                isOpen={showExitConfirm}
                onClose={() => setShowExitConfirm(false)}
                title="✨ 结束照片回忆？"
                type="warning"
            >
                <div className="space-y-4">
                    <p className="text-white/80 leading-relaxed text-lg text-center">
                        这不仅是时光的回放，也是感动的定格。<br />
                        您确定要<span className="text-yellow-400 font-bold px-1">收起这份记忆</span>，回到主会场吗？
                    </p>
                    <div className="flex gap-4 pt-2">
                        <Button
                            variant="primary"
                            fullWidth
                            onClick={() => setShowExitConfirm(false)}
                        >
                            继续回味
                        </Button>
                        <Button
                            variant="danger"
                            fullWidth
                            onClick={() => {
                                setShowExitConfirm(false);
                                setIsClosedManually(true);
                            }}
                        >
                            提前结束
                        </Button>
                    </div>
                </div>
            </Modal>

            <style>{`
                @keyframes flash {
                    0% { opacity: 0; }
                    30% { opacity: 0.8; }
                    100% { opacity: 0; }
                }
                .animate-flash {
                    opacity: 0;
                    animation: flash 0.6s ease-out forwards;
                }
                .font-handwriting {
                    font-family: 'Brush Script MT', 'Comic Sans MS', cursive;
                    letter-spacing: 0.6px;
                }
            `}</style>
        </>
    );
};
