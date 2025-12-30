import { useCallback, useRef } from 'react';
import { PhotoWallBusiness } from '../business/photoWallBusiness';

/**
 * 照片墙事件处理器Hook
 * 负责创建所有事件处理函数，连接业务逻辑层和UI层
 */
export const usePhotoWallHandlers = ({
  // 数据
  photos,
  currentUserId,
  isAdmin,
  canvasScale,

  // 业务操作
  addPhoto,
  updatePhoto,
  deletePhoto,
  violatePhoto,
  likePhoto,
  addComment,
  deleteComment,
  setActivePhoto,

  // 模态框操作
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
}) => {
  // 保存点击位置的ref
  const clickPositionRef = useRef({ x: 0, y: 0 });

  /**
   * 处理照片上传
   */
  const handlePhotoUpload = useCallback(async (photoData) => {
    // 使用保存的点击位置
    const uploadData = {
      ...photoData,
      x: clickPositionRef.current.x,
      y: clickPositionRef.current.y
    };

    const result = await PhotoWallBusiness.handlePhotoUpload(uploadData, photos);

    if (result.success) {
      // 成功：无需额外处理，socket会自动更新
      setIsUploadOpen(false);
    } else {
      // 失败：显示错误信息
      if (result.error === 'duplicate') {
        // 重复照片：静默处理，不显示错误
        setIsUploadOpen(false);
      } else {
        // 其他错误：显示错误提示
        openErrorModal('上传失败', result.message);
      }
    }
  }, [photos, setIsUploadOpen, openErrorModal]);

  /**
   * 处理照片删除
   */
  const handlePhotoDelete = useCallback((photoOrPhotos) => {
    const targets = Array.isArray(photoOrPhotos) ? photoOrPhotos : [photoOrPhotos];
    if (targets.length === 0) return;

    // 验证权限
    const { canDelete, needsReason } = PhotoWallBusiness.validateBatchDeletePermission(
      targets,
      currentUserId,
      isAdmin
    );

    if (!canDelete) {
      openErrorModal('无权限', '您没有权限删除这些照片');
      return;
    }

    // 生成确认信息
    const { title, message } = PhotoWallBusiness.generateDeleteConfirmation(targets);

    if (needsReason) {
      // 需要填写理由
      openDeleteReasonModal(targets);
    } else {
      // 直接确认删除
      openConfirmModal(title, message, async () => {
        await PhotoWallBusiness.handleBatchPhotoDelete(targets);
      });
    }
  }, [currentUserId, isAdmin, openDeleteReasonModal, openConfirmModal, openErrorModal]);

  /**
   * 处理照片违规标记
   */
  const handlePhotoViolate = useCallback((photo) => {
    // 验证权限
    const { canViolate, needsReason } = PhotoWallBusiness.validateViolatePermission(
      photo,
      isAdmin
    );

    if (!canViolate) {
      openErrorModal('无权限', '只有管理员可以标记违规内容');
      return;
    }

    if (photo.isViolated) {
      // 取消违规标记：直接执行
      PhotoWallBusiness.handlePhotoViolate(photo.id, false);
    } else if (needsReason) {
      // 标记为违规：需要填写理由
      openViolateReasonModal(photo);
    }
  }, [isAdmin, openViolateReasonModal, openErrorModal]);

  /**
   * 处理理由确认（删除或违规标记）
   */
  const handleReasonConfirm = useCallback(async (reason, modalState) => {
    const { type, targetPhotos, targetPhoto } = modalState;

    if (type === 'delete' && targetPhotos) {
      await PhotoWallBusiness.handleBatchPhotoDelete(targetPhotos, reason);
    } else if (type === 'violate' && targetPhoto) {
      await PhotoWallBusiness.handlePhotoViolate(targetPhoto.id, true, reason);
    }

    // 关闭理由输入模态框
    closeReasonModal();
  }, [closeReasonModal]);

  /**
   * 处理照片位置更新
   */
  const handlePhotoUpdate = useCallback((id, updates) => {
    const processedUpdates = PhotoWallBusiness.handlePhotoPositionUpdate(id, updates, photos);
    updatePhoto(id, processedUpdates);
  }, [photos, updatePhoto]);

  /**
   * 处理照片点赞
   */
  const handlePhotoLike = useCallback((photoId) => {
    PhotoWallBusiness.handlePhotoLike(photoId);
  }, []);

  /**
   * 处理评论添加
   */
  const handleCommentAdd = useCallback((photoId, text) => {
    PhotoWallBusiness.handleCommentAdd(photoId, text);
  }, []);

  /**
   * 处理评论删除
   */
  const handleCommentDelete = useCallback((photoId, commentId) => {
    PhotoWallBusiness.handleCommentDelete(photoId, commentId);
  }, []);

  /**
   * 处理照片查看
   */
  const handlePhotoView = useCallback((photo) => {
    setActivePhoto(photo);
  }, [setActivePhoto]);

  /**
   * 处理墙面点击（上传）
   */
  const handleWallClick = useCallback((e, hasActiveModal, isCanvasDragging, canvasElement) => {
    if (!e.target.classList.contains('photo-wall')) return;

    if (PhotoWallBusiness.canClickWallToUpload(hasActiveModal, isCanvasDragging)) {
      // 计算并保存点击位置
      clickPositionRef.current = PhotoWallBusiness.calculateClickPosition(
        e,
        canvasElement,
        canvasScale
      );

      setIsUploadOpen(true);
    }
  }, [setIsUploadOpen, canvasScale]);

  /**
   * 处理照片旋转请求（从PhotoItem触发）
   */
  const handlePhotoRotateRequest = useCallback((photo) => {
    openRotateModal(photo);
  }, [openRotateModal]);

  /**
   * 处理旋转角度设置（直接设置值）
   */
  const handleRotationChange = useCallback((rotation) => {
    updateRotation(rotation);
  }, [updateRotation]);

  /**
   * 处理旋转角度调整（增量调整）
   */
  const handleRotationAdjust = useCallback((degrees) => {
    updateRotation(prev => prev + degrees);
  }, [updateRotation]);

  /**
   * 确认照片旋转
   */
  const handleRotationConfirm = useCallback((photo, rotation) => {
    updatePhoto(photo.id, { rotate: rotation });
    closeRotateModal();
  }, [updatePhoto, closeRotateModal]);

  /**
   * 处理照片删除请求（从PhotoItem触发）
   */
  const handlePhotoDeleteRequest = useCallback((photo) => {
    openPhotoDeleteModal(photo);
  }, [openPhotoDeleteModal]);

  /**
   * 确认照片删除（从PhotoItem的模态框）
   */
  const handlePhotoDeleteConfirm = useCallback((photo) => {
    deletePhoto(photo.id);
    closePhotoDeleteModal();
  }, [deletePhoto, closePhotoDeleteModal]);

  return {
    handlePhotoUpload,
    handlePhotoDelete,
    handlePhotoViolate,
    handleReasonConfirm,
    handlePhotoUpdate,
    handlePhotoLike,
    handleCommentAdd,
    handleCommentDelete,
    handlePhotoView,
    handleWallClick,
    handlePhotoRotateRequest,
    handleRotationChange,
    handleRotationAdjust,
    handleRotationConfirm,
    handlePhotoDeleteRequest,
    handlePhotoDeleteConfirm
  };
};

