import React, { useState, useEffect } from "react";
import UploadPanel from "./UploadPanel";
import PhotoItem from "./PhotoItem";
import PhotoViewerModal from "./PhotoViewerModal";
import PhotoWallTutorial from "./PhotoWallTutorial";
import CanvasZoom from "./CanvasZoom";
import { useAuth } from "../../../contexts/AuthContext";
import { useSound } from "../../../hooks/useSound";
import "./photoWall.css";

export default function PhotoWall() {
    const { username: currentUserId } = useAuth();
    const { playCamera } = useSound();
    const [photos, setPhotos] = useState(() => {
        // Try to load initial photos from localStorage for persistence in this demo
        const saved = localStorage.getItem('celebration_photos');
        return saved ? JSON.parse(saved) : [];
    });
    const [activePhoto, setActivePhoto] = useState(null);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [hasActiveModal, setHasActiveModal] = useState(false); // 跟踪是否有活动的模态框
    const [isCanvasDragging, setIsCanvasDragging] = useState(false); // 跟踪画布拖拽状态
    const [canvasScale, setCanvasScale] = useState(1); // 跟踪画布缩放比例

    // Save to localStorage whenever photos change
    useEffect(() => {
        localStorage.setItem('celebration_photos', JSON.stringify(photos));
    }, [photos]);

    const addPhoto = (photo) => {
        // 检查并调整位置以避免覆盖
        const adjustedPhoto = findNonOverlappingPosition(photo, photos);
        setPhotos(prev => [...prev, adjustedPhoto]);
        playCamera(); // 播放相机快门音效
    };

    // 检测两个照片是否重叠
    const isOverlapping = (photo1, photo2) => {
        // 照片的大小估算（考虑缩放）
        const getPhotoSize = (photo) => {
            const baseWidth = 200; // 基础宽度
            const baseHeight = 250; // 基础高度（包括polaroid底部）
            const scale = photo.scale || 1;
            return {
                width: baseWidth * scale,
                height: baseHeight * scale
            };
        };

        const size1 = getPhotoSize(photo1);
        const size2 = getPhotoSize(photo2);

        // 计算边界
        const left1 = photo1.x;
        const right1 = photo1.x + size1.width;
        const top1 = photo1.y;
        const bottom1 = photo1.y + size1.height;

        const left2 = photo2.x;
        const right2 = photo2.x + size2.width;
        const top2 = photo2.y;
        const bottom2 = photo2.y + size2.height;

        // 检测重叠
        return !(right1 < left2 || left1 > right2 || bottom1 < top2 || top1 > bottom2);
    };

    // 查找不重叠的位置
    const findNonOverlappingPosition = (newPhoto, existingPhotos) => {
        let adjustedPhoto = { ...newPhoto };
        let attempts = 0;
        const maxAttempts = 50;

        while (attempts < maxAttempts) {
            let hasOverlap = false;

            for (const existingPhoto of existingPhotos) {
                if (isOverlapping(adjustedPhoto, existingPhoto)) {
                    hasOverlap = true;
                    break;
                }
            }

            if (!hasOverlap) {
                return adjustedPhoto;
            }

            // 尝试新位置：螺旋式向外扩展
            attempts++;
            const angle = (attempts * 137.5) * (Math.PI / 180); // 黄金角度
            const radius = attempts * 30;
            adjustedPhoto.x = newPhoto.x + Math.cos(angle) * radius;
            adjustedPhoto.y = newPhoto.y + Math.sin(angle) * radius;

            // 确保在可视范围内
            adjustedPhoto.x = Math.max(50, Math.min(window.innerWidth - 300, adjustedPhoto.x));
            adjustedPhoto.y = Math.max(50, Math.min(window.innerHeight - 400, adjustedPhoto.y));
        }

        return adjustedPhoto;
    };

    const updatePhoto = (id, updater) => {
        setPhotos(prev => prev.map(p => {
            if (p.id === id) {
                const updated = { ...p, ...updater };

                // 如果是位置更新，检查是否覆盖其他照片
                if (updater.x !== undefined || updater.y !== undefined) {
                    const otherPhotos = prev.filter(photo => photo.id !== id);

                    // 检查是否覆盖了其他照片
                    for (const otherPhoto of otherPhotos) {
                        if (isOverlapping(updated, otherPhoto)) {
                            // 移动被覆盖的照片到新位置
                            const movedPhoto = findNonOverlappingPosition(
                                otherPhoto,
                                prev.filter(p => p.id !== otherPhoto.id)
                            );

                            // 更新被覆盖照片的位置
                            setTimeout(() => {
                                setPhotos(current => current.map(cp =>
                                    cp.id === otherPhoto.id ? movedPhoto : cp
                                ));
                            }, 100);
                        }
                    }
                }

                return updated;
            }
            return p;
        }));

        // If the active photo is being updated, update it too
        if (activePhoto && activePhoto.id === id) {
            setActivePhoto(prev => ({ ...prev, ...updater }));
        }
    };

    const deletePhoto = (id) => {
        setPhotos(prev => prev.filter(p => p.id !== id));
    };

    const handleWallClick = (e) => {
        // 只有点击photo-wall本身（空白处）且没有活动模态框且不在拖拽画布时才打开上传面板
        if (e.target.classList.contains('photo-wall') && !hasActiveModal && !isCanvasDragging) {
            setIsUploadOpen(true);
        }
    };

    return (
        <div className="photo-wall-container">
            <div className="absolute top-8 left-8 z-20 pointer-events-none">
                <div className="flex items-center gap-4">
                    <div>
                        <h2 className="text-3xl font-black text-white flex items-center gap-3">
                            <span className="text-red-500">📸</span>
                            跨年时光墙
                        </h2>
                        <p className="text-white/40 text-sm mt-1">点击空白处上传照片，记录跨年瞬间</p>
                    </div>

                    {/* 画布缩放时显示的上传按钮 */}
                    {canvasScale !== 1 && (
                        <button
                            onClick={() => setIsUploadOpen(true)}
                            className="pointer-events-auto bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                        >
                            <span className="text-xl">📸</span>
                            上传照片
                        </button>
                    )}
                </div>
            </div>

            <UploadPanel
                onUpload={addPhoto}
                currentUserId={currentUserId}
                isOpen={isUploadOpen}
                onOpenChange={setIsUploadOpen}
            />

            {/* 画布缩放容器 */}
            <CanvasZoom
                onDraggingChange={setIsCanvasDragging}
                onScaleChange={setCanvasScale}
            >
                <div className="photo-wall" onClick={handleWallClick}>
                    {photos.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <div className="text-8xl mb-4 opacity-10 grayscale">🖼️</div>
                            <p className="text-white/20 text-lg font-medium">时光墙还是空的，点击空白处上传第一张照片吧</p>
                        </div>
                    )}

                    {photos.map(photo => (
                        <PhotoItem
                            key={photo.id}
                            photo={photo}
                            isOwner={photo.userId === currentUserId}
                            onUpdate={updatePhoto}
                            onDelete={deletePhoto}
                            onView={() => setActivePhoto(photo)}
                            onModalChange={setHasActiveModal}
                        />
                    ))}
                </div>
            </CanvasZoom>

            {activePhoto && (
                <PhotoViewerModal
                    photo={activePhoto}
                    onClose={() => setActivePhoto(null)}
                />
            )}

            {/* 使用引导 */}
            <PhotoWallTutorial />
        </div>
    );
}
