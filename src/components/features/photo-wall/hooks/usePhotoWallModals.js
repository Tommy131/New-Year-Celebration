import { useState, useCallback } from 'react';

/**
 * 照片墙模态框状态管理Hook
 * 统一管理所有模态框的状态和操作
 */
export const usePhotoWallModals = () => {
  // 管理面板状态
  const [isManagementOpen, setIsManagementOpen] = useState(false);

  // 理由输入模态框状态
  const [reasonModal, setReasonModal] = useState({
    isOpen: false,
    type: null, // 'delete' | 'violate'
    targetPhotos: [], // 批量删除时使用
    targetPhoto: null // 单个违规标记时使用
  });

  // 确认模态框状态
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null
  });

  // 错误提示模态框状态
  const [errorModal, setErrorModal] = useState({
    isOpen: false,
    title: '',
    message: ''
  });

  // 照片旋转模态框状态（从PhotoItem提升）
  const [rotateModal, setRotateModal] = useState({
    isOpen: false,
    photo: null,
    tempRotation: 0
  });

  // 照片删除确认模态框状态（从PhotoItem提升）
  const [photoDeleteModal, setPhotoDeleteModal] = useState({
    isOpen: false,
    photo: null
  });

  // 打开管理面板
  const openManagement = useCallback(() => {
    setIsManagementOpen(true);
  }, []);

  // 关闭管理面板
  const closeManagement = useCallback(() => {
    setIsManagementOpen(false);
  }, []);

  // 打开理由输入模态框（删除）
  const openDeleteReasonModal = useCallback((photos) => {
    setReasonModal({
      isOpen: true,
      type: 'delete',
      targetPhotos: Array.isArray(photos) ? photos : [photos],
      targetPhoto: null
    });
  }, []);

  // 打开理由输入模态框（违规标记）
  const openViolateReasonModal = useCallback((photo) => {
    setReasonModal({
      isOpen: true,
      type: 'violate',
      targetPhotos: [],
      targetPhoto: photo
    });
  }, []);

  // 关闭理由输入模态框
  const closeReasonModal = useCallback(() => {
    setReasonModal({
      isOpen: false,
      type: null,
      targetPhotos: [],
      targetPhoto: null
    });
  }, []);

  // 打开确认模态框
  const openConfirmModal = useCallback((title, message, onConfirm) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm
    });
  }, []);

  // 关闭确认模态框
  const closeConfirmModal = useCallback(() => {
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  }, []);

  // 打开错误提示模态框
  const openErrorModal = useCallback((title, message) => {
    setErrorModal({
      isOpen: true,
      title,
      message
    });
  }, []);

  // 关闭错误提示模态框
  const closeErrorModal = useCallback(() => {
    setErrorModal(prev => ({ ...prev, isOpen: false }));
  }, []);

  // 打开照片旋转模态框
  const openRotateModal = useCallback((photo) => {
    setRotateModal({
      isOpen: true,
      photo,
      tempRotation: photo.rotate || 0
    });
  }, []);

  // 关闭照片旋转模态框
  const closeRotateModal = useCallback(() => {
    setRotateModal({
      isOpen: false,
      photo: null,
      tempRotation: 0
    });
  }, []);

  // 更新旋转角度
  const updateRotation = useCallback((rotationOrUpdater) => {
    setRotateModal(prev => ({
      ...prev,
      tempRotation: typeof rotationOrUpdater === 'function'
        ? rotationOrUpdater(prev.tempRotation)
        : rotationOrUpdater
    }));
  }, []);

  // 打开照片删除确认模态框
  const openPhotoDeleteModal = useCallback((photo) => {
    setPhotoDeleteModal({
      isOpen: true,
      photo
    });
  }, []);

  // 关闭照片删除确认模态框
  const closePhotoDeleteModal = useCallback(() => {
    setPhotoDeleteModal({
      isOpen: false,
      photo: null
    });
  }, []);

  return {
    // 状态
    isManagementOpen,
    reasonModal,
    confirmModal,
    errorModal,
    rotateModal,
    photoDeleteModal,

    // 操作方法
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
  };
};
