import React from "react";
import { FolderOpen } from "lucide-react";
import UploadPanel from "./UploadPanel";
import PhotoItem from "./PhotoItem";
import PhotoViewerModal from "./PhotoViewerModal";
import PhotoWallTutorial from "./PhotoWallTutorial";
import PhotoManagementPanel from "./PhotoManagementPanel";
import PhotoRotateModal from "./PhotoRotateModal";
import AdminReasonModal from "./AdminReasonModal";
import CanvasZoom from "./CanvasZoom";
import ConfirmModal from "../../ui/common/ConfirmModal";
import { Modal } from "../../ui/common/Modal";
import { useAuth } from "../../../contexts/AuthContext";
import { useSound } from "../../../hooks/useSound";
import { usePhotoWall } from "./hooks/usePhotoWall";
import { usePhotoWallModals } from "./hooks/usePhotoWallModals";
import { usePhotoWallHandlers } from "./hooks/usePhotoWallHandlers";
import "./photoWall.css";

/**
 * 照片墙主组件
 * 职责：UI渲染和组件组合，不包含业务逻辑
 */
export default function PhotoWall({ onInspectUser, onPhotosSync, focusPhotoId, onFocusPhotoComplete }) {
    // ==================== 认证和权限 ====================
    const { username, role } = useAuth();
    const currentUserId = username;
    const isAdmin = role === 'admin' || role === 'root';

    // ==================== 音效 ====================
    const { playCamera } = useSound();

    // ==================== 画布引用 ====================
    const canvasRef = React.useRef(null);

    // ==================== 画布拖拽状态 ====================
    const [isCanvasDragging, setIsCanvasDragging] = React.useState(false);
    const [canvasPosition, setCanvasPosition] = React.useState({ x: 0, y: 0 });

    // ==================== 照片墙核心状态 ====================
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
        setCanvasScale,
        setHighlightedPhotoId,
        addPhoto,
        updatePhoto,
        deletePhoto,
        violatePhoto,
        likePhoto,
        addComment,
        deleteComment
    } = usePhotoWall(currentUserId, playCamera);

    // ==================== 模态框状态管理 ====================
    const {
        isManagementOpen,
        reasonModal,
        confirmModal,
        errorModal,
        rotateModal,
        photoDeleteModal,
        openManagement,
        closeManagement,
        openDeleteReasonModal,
        openViolateReasonModal,
        closeReasonModal,
        openConfirmModal,
        closeConfirmModal,
        openErrorModal,
        closeErrorModal,
        openRotateModal,
        closeRotateModal,
        updateRotation,
        openPhotoDeleteModal,
        closePhotoDeleteModal
    } = usePhotoWallModals();

    // ==================== 事件处理器 ====================
    const {
        handlePhotoUpload,
        handlePhotoDelete,
        handlePhotoViolate,
        handleReasonConfirm,
        handlePhotoUpdate,
        handlePhotoLike,
        handleCommentAdd,
        handleCommentDelete,
        handlePhotoView,
        handlePhotoRotateRequest,
        handleRotationChange,
        handleRotationAdjust,
        handleRotationConfirm,
        handlePhotoDeleteRequest,
        handlePhotoDeleteConfirm
    } = usePhotoWallHandlers({
        photos,
        currentUserId,
        isAdmin,
        canvasScale,
        canvasPosition,
        canvasRef,
        addPhoto,
        updatePhoto,
        deletePhoto,
        violatePhoto,
        likePhoto,
        addComment,
        deleteComment,
        setActivePhoto,
        openDeleteReasonModal,
        openViolateReasonModal,
        closeReasonModal,
        openConfirmModal,
        openErrorModal,
        setIsUploadOpen,
        openRotateModal,
        openPhotoDeleteModal,
        closeRotateModal,
        closePhotoDeleteModal,
        updateRotation
    });

    // ==================== 副作用：同步照片到父组件 ====================
    React.useEffect(() => {
        if (onPhotosSync) {
            onPhotosSync(photos);
        }
    }, [photos, onPhotosSync]);

    // ==================== 副作用：处理外部焦点请求 ====================
    React.useEffect(() => {
        if (focusPhotoId) {
            const photo = photos.find(p => p.id === focusPhotoId);
            if (photo) {
                setActivePhoto(photo);
                if (onFocusPhotoComplete) onFocusPhotoComplete();
            }
        }
    }, [focusPhotoId, photos, setActivePhoto, onFocusPhotoComplete]);


    // ==================== UI渲染 ====================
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
                                onClick={openManagement}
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

            {/* 上传面板 */}
            <UploadPanel
                onUpload={handlePhotoUpload}
                currentUserId={currentUserId}
                isOpen={isUploadOpen}
                onOpenChange={setIsUploadOpen}
            />

            {/* 照片管理面板 */}
            <PhotoManagementPanel
                isOpen={isManagementOpen}
                onClose={closeManagement}
                photos={photos}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
                onDelete={handlePhotoDelete}
                onViolate={handlePhotoViolate}
                onViewPhoto={handlePhotoView}
                highlightedPhotoId={highlightedPhotoId}
                setHighlightedPhotoId={setHighlightedPhotoId}
            />

            {/* 管理员理由输入模态框 */}
            <AdminReasonModal
                isOpen={reasonModal.isOpen}
                onClose={closeReasonModal}
                onConfirm={(reason) => handleReasonConfirm(reason, reasonModal)}
                title={reasonModal.type === 'delete'
                    ? (reasonModal.targetPhotos.length > 1
                        ? `确定批量删除这 ${reasonModal.targetPhotos.length} 张照片？`
                        : "确定删除该照片？")
                    : "标记为违规内容？"}
                statusLabel={reasonModal.type === 'delete' ? "彻底删除" : "内容封禁"}
            />

            {/* 确认模态框 */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={closeConfirmModal}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
            />

            {/* 错误提示模态框 */}
            <Modal
                isOpen={errorModal.isOpen}
                onClose={closeErrorModal}
                title={errorModal.title}
                message={errorModal.message}
                type="error"
            />

            {/* 画布缩放容器 */}
            <CanvasZoom
                onDraggingChange={setIsCanvasDragging}
                onScaleChange={setCanvasScale}
                onPositionChange={setCanvasPosition}
            >
                <div
                    ref={canvasRef}
                    className="photo-wall"
                >
                    {/* 空状态提示 */}
                    {photos.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <div className="text-8xl mb-4 opacity-10 grayscale">🖼️</div>
                            <p className="text-white/20 text-lg font-medium">时光墙还是空的，点击上方「上传照片」按钮开始吧</p>
                        </div>
                    )}

                    {/* 照片列表 */}
                    {photos.map(photo => (
                        <PhotoItem
                            key={photo.id}
                            photo={photo}
                            isOwner={photo.userId === currentUserId || isAdmin}
                            isAdmin={isAdmin}
                            isHighlighted={highlightedPhotoId === photo.id}
                            onUpdate={handlePhotoUpdate}
                            onDelete={() => handlePhotoDelete(photo)}
                            onViolate={() => handlePhotoViolate(photo)}
                            onView={() => handlePhotoView(photo)}
                            onModalChange={setHasActiveModal}
                            onRotateRequest={() => handlePhotoRotateRequest(photo)}
                            onDeleteRequest={() => handlePhotoDeleteRequest(photo)}
                        />
                    ))}
                </div>
            </CanvasZoom>

            {/* 照片查看器模态框 */}
            {activePhoto && (
                <PhotoViewerModal
                    photo={activePhoto}
                    onClose={() => setActivePhoto(null)}
                    onLike={handlePhotoLike}
                    onAddComment={handleCommentAdd}
                    onDeleteComment={handleCommentDelete}
                    onDeletePhoto={() => handlePhotoDelete(activePhoto)}
                    onUpdatePhoto={handlePhotoUpdate}
                    currentUserId={currentUserId}
                    isAdmin={isAdmin}
                    onInspectUser={onInspectUser}
                />
            )}

            {/* 照片旋转模态框（全局渲染） */}
            {rotateModal.isOpen && rotateModal.photo && (
                <PhotoRotateModal
                    photo={rotateModal.photo}
                    tempRotation={rotateModal.tempRotation}
                    onRotate={handleRotationAdjust}
                    onConfirm={() => handleRotationConfirm(rotateModal.photo, rotateModal.tempRotation)}
                    onClose={closeRotateModal}
                    onRotationChange={handleRotationChange}
                />
            )}

            {/* 照片删除确认模态框（全局渲染） */}
            {photoDeleteModal.isOpen && photoDeleteModal.photo && (
                <Modal
                    isOpen={photoDeleteModal.isOpen}
                    onClose={closePhotoDeleteModal}
                    title="确认删除"
                    type="error"
                >
                    <div className="py-4">
                        <p className="text-white/80 mb-6 text-center">
                            确定要删除这张照片吗？此操作无法撤销。
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={closePhotoDeleteModal}
                                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
                            >
                                取消
                            </button>
                            <button
                                onClick={() => handlePhotoDeleteConfirm(photoDeleteModal.photo)}
                                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-xl font-bold transition-all"
                            >
                                确认删除
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* 使用引导 */}
            <PhotoWallTutorial />

            {/* 相机闪光灯特效 */}
            {showFlash && <div className="camera-flash" />}
        </div>
    );
}
