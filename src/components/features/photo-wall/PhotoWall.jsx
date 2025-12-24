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
            <div className="absolute top-8 left-8 z-20 pointer-events-none">
                <div className="flex items-center gap-4">
                    <div>
                        <h2 className="text-3xl font-black text-white flex items-center gap-3">
                            <span className="text-red-500">📸</span>
                            跨年时光墙
                            <button
                                onClick={() => setIsManagementOpen(true)}
                                className="ml-2 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 transition-all pointer-events-auto flex items-center gap-2 text-sm font-bold"
                                title="管理我的照片"
                            >
                                <FolderOpen size={18} />
                                管理
                            </button>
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
