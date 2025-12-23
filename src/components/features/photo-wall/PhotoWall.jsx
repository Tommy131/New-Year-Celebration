import React from "react";
import UploadPanel from "./UploadPanel";
import PhotoItem from "./PhotoItem";
import PhotoViewerModal from "./PhotoViewerModal";
import PhotoWallTutorial from "./PhotoWallTutorial";
import CanvasZoom from "./CanvasZoom";
import { useAuth } from "../../../contexts/AuthContext";
import { useSound } from "../../../hooks/useSound";
import { usePhotoWall } from "./hooks/usePhotoWall";
import "./photoWall.css";

export default function PhotoWall() {
    const { username: currentUserId } = useAuth();
    const { playCamera } = useSound();

    // 使用自定义hook管理所有状态和逻辑
    const {
        photos,
        activePhoto,
        isUploadOpen,
        hasActiveModal,
        canvasScale,
        setActivePhoto,
        setIsUploadOpen,
        setHasActiveModal,
        setIsCanvasDragging,
        setCanvasScale,
        addPhoto,
        updatePhoto,
        deletePhoto,
        handleWallClick
    } = usePhotoWall(currentUserId, playCamera);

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
