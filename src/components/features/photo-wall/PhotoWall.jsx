import React, { useState } from "react";
import { FolderOpen } from "lucide-react";
import UploadPanel from "./UploadPanel";
import PhotoItem from "./PhotoItem";
import PhotoViewerModal from "./PhotoViewerModal";
import PhotoWallTutorial from "./PhotoWallTutorial";
import PhotoManagementPanel from "./PhotoManagementPanel";
import AdminReasonModal from "./AdminReasonModal";
import CanvasZoom from "./CanvasZoom";
import ConfirmModal from "../../ui/common/ConfirmModal";
import { Modal } from "../../ui/common/Modal";
import { useAuth } from "../../../contexts/AuthContext";
import { useSound } from "../../../hooks/useSound";
import { usePhotoWall } from "./hooks/usePhotoWall";
import "./photoWall.css";

export default function PhotoWall({ onInspectUser, onPhotosSync, focusPhotoId, onFocusPhotoComplete }) {
    const { username, userUuid, role } = useAuth();
    const currentUserId = username; // Keeping username as currentUserId for photo ownership checks
    const { playCamera } = useSound();

    const isAdmin = role === 'admin' || role === 'root';

    // 使用自定义hook管理所有状态和逻辑
    const {
        photos,
        activePhoto,
        isUploadOpen,
        hasActiveModal,
        canvasScale,
        highlightedPhotoId,
        showFlash,
        setActivePhoto,
        setIsUploadOpen,
        setHasActiveModal,
        setIsCanvasDragging,
        setCanvasScale,
        setHighlightedPhotoId,
        addPhoto,
        updatePhoto,
        deletePhoto,
        violatePhoto,
        likePhoto,
        addComment,
        deleteComment,
        handleWallClick,
        photoItemRef
    } = usePhotoWall(currentUserId, playCamera);

    // Sync photos with parent if needed
    React.useEffect(() => {
        if (onPhotosSync) {
            onPhotosSync(photos);
        }
    }, [photos, onPhotosSync]);

    // Handle focus from external sources (like UserInspectModal)
    React.useEffect(() => {
        if (focusPhotoId) {
            const photo = photos.find(p => p.id === focusPhotoId);
            if (photo) {
                setActivePhoto(photo);
                // Clear focus request
                if (onFocusPhotoComplete) onFocusPhotoComplete();
            }
        }
    }, [focusPhotoId, photos, setActivePhoto, onFocusPhotoComplete]);

    const [isManagementOpen, setIsManagementOpen] = useState(false);
    const [reasonModal, setReasonModal] = useState({
        isOpen: false,
        type: null,
        targetPhotos: []
    });
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: "",
        message: "",
        onConfirm: null
    });
    const [errorModal, setErrorModal] = useState({
        isOpen: false,
        title: "",
        message: ""
    });

    const handlePhotoDelete = (photoOrPhotos) => {
        const targets = Array.isArray(photoOrPhotos) ? photoOrPhotos : [photoOrPhotos];
        if (targets.length === 0) return;

        // 管理员删除他人照片，或删除违规照片，需要填写理由
        const needsReason = isAdmin && targets.some(p => p.userId !== currentUserId || p.isViolated);

        if (needsReason) {
            setReasonModal({ isOpen: true, type: 'delete', targetPhotos: targets });
        } else {
            setConfirmModal({
                isOpen: true,
                title: targets.length > 1 ? `确定删除选中的 ${targets.length} 张照片？` : "确定删除照片？",
                message: "删除后照片将无法找回，所有人的点赞和评论也会一并消失哦。",
                onConfirm: () => targets.forEach(p => deletePhoto(p.id))
            });
        }
    };

    const handlePhotoViolate = (photo) => {
        if (photo.isViolated) {
            violatePhoto(photo.id, false);
        } else {
            setReasonModal({ isOpen: true, type: 'violate', targetPhoto: photo });
        }
    };

    const handleReasonConfirm = (reason) => {
        const { type, targetPhotos, targetPhoto } = reasonModal;
        if (type === 'delete' && targetPhotos) {
            targetPhotos.forEach(p => deletePhoto(p.id, reason));
        } else if (type === 'violate' && targetPhoto) {
            violatePhoto(targetPhoto.id, true, reason);
        }
        setReasonModal({ isOpen: false, type: null, targetPhotos: [], targetPhoto: null });
    };

    const handleAddPhoto = async (photoData) => {
        try {
            await addPhoto(photoData);
            // 无感上传，不提示重复信息
        } catch (error) {
            setErrorModal({
                isOpen: true,
                title: "上传失败",
                message: "抱歉，由于服务器繁忙或网络波动，照片未能成功上传。请稍后再试。"
            });
        }
    };

    return (
        <div className="photo-wall-container">
            {/* 顶部悬浮操作中心 */}
            <div className="absolute top-3 left-3 right-3 sm:top-6 sm:left-6 sm:right-6 z-30 pointer-events-none flex items-start justify-between">
                {/* 左侧标题区 */}
                <div className="pointer-events-auto bg-black/40 backdrop-blur-xl border border-white/10 p-2.5 px-4 sm:p-4 sm:px-6 rounded-2xl sm:rounded-3xl shadow-2xl transition-all hover:bg-black/50 overflow-hidden max-w-[90vw]">
                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="flex flex-col min-w-0">
                            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 tracking-tight whitespace-nowrap">
                                <span className="bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent opacity-90">
                                    跨年时光墙
                                </span>
                            </h2>
                            <p className="text-[10px] uppercase tracking-[0.2em] font-bold mt-0.5 text-red-500/80 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">
                                New Year Memories
                            </p>
                        </div>

                        {/* 分隔线 */}
                        <div className="h-6 sm:h-8 w-px bg-white/10 mx-1 sm:mx-2"></div>

                        {/* 按钮组 */}
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <button
                                onClick={() => setIsManagementOpen(true)}
                                className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all text-xs sm:text-sm font-bold border border-white/5 active:scale-95 group"
                                title="管理我的照片"
                            >
                                <FolderOpen size={14} className="sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
                                <span className="hidden sm:inline">管理</span>
                            </button>

                            <button
                                onClick={() => setIsUploadOpen(true)}
                                className="flex items-center gap-1.5 sm:gap-2 px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-[0_4px_15px_rgba(239,68,68,0.3)] hover:shadow-[0_8px_25px_rgba(239,68,68,0.5)] transition-all text-xs sm:text-sm font-black active:scale-95 hover:scale-105 group"
                            >
                                <span className="text-sm sm:text-lg group-hover:rotate-12 transition-transform">📸</span>
                                <span className="hidden sm:inline">上传照片</span>
                                <span className="inline sm:hidden">上传</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* 右侧：状态/提示 */}
                <div className="pointer-events-auto hidden lg:block">
                    <div className="bg-black/20 backdrop-blur-md border border-white/5 px-4 py-2 rounded-2xl text-[10px] text-white/30 font-bold uppercase tracking-widest">
                        {photos.length} Photos Captured
                    </div>
                </div>
            </div>

            <UploadPanel
                onUpload={handleAddPhoto}
                currentUserId={currentUserId}
                isOpen={isUploadOpen}
                onOpenChange={setIsUploadOpen}
            />

            <PhotoManagementPanel
                isOpen={isManagementOpen}
                onClose={() => setIsManagementOpen(false)}
                photos={photos}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
                onDelete={handlePhotoDelete}
                onViolate={handlePhotoViolate}
                onViewPhoto={setActivePhoto}
                highlightedPhotoId={highlightedPhotoId}
                setHighlightedPhotoId={setHighlightedPhotoId}
            />

            <AdminReasonModal
                isOpen={reasonModal.isOpen}
                onClose={() => setReasonModal({ isOpen: false, type: null, targetPhotos: [] })}
                onConfirm={handleReasonConfirm}
                title={reasonModal.type === 'delete' ? (reasonModal.targetPhotos.length > 1 ? `确定批量删除这 ${reasonModal.targetPhotos.length} 张照片？` : "确定删除该照片？") : "标记为违规内容？"}
                statusLabel={reasonModal.type === 'delete' ? "彻底删除" : "内容封禁"}
            />

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
            />

            <Modal
                isOpen={errorModal.isOpen}
                onClose={() => setErrorModal(prev => ({ ...prev, isOpen: false }))}
                title={errorModal.title}
                message={errorModal.message}
                type="error"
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
                            isOwner={photo.userId === currentUserId || isAdmin}
                            isAdmin={isAdmin}
                            isHighlighted={highlightedPhotoId === photo.id}
                            onUpdate={updatePhoto}
                            onDelete={() => handlePhotoDelete(photo)}
                            onViolate={() => handlePhotoViolate(photo)}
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
                    onLike={likePhoto}
                    onAddComment={addComment}
                    onDeleteComment={deleteComment}
                    onDeletePhoto={() => handlePhotoDelete(activePhoto)}
                    onUpdatePhoto={updatePhoto}
                    currentUserId={currentUserId}
                    isAdmin={isAdmin}
                    onInspectUser={onInspectUser}
                />
            )}

            {/* 使用引导 */}
            <PhotoWallTutorial />

            {/* 相机闪光灯特效 */}
            {showFlash && <div className="camera-flash" />}
        </div>
    );
}
