import { useState, useEffect } from 'react';
import { findNonOverlappingPosition, checkAndResolveOverlap } from '../utils/photoOverlapUtils';

/**
 * 照片墙状态管理Hook
 */
export const usePhotoWall = (currentUserId, playCamera) => {
  const [photos, setPhotos] = useState(() => {
    // 从localStorage加载初始照片
    const saved = localStorage.getItem('celebration_photos');
    return saved ? JSON.parse(saved) : [];
  });

  const [activePhoto, setActivePhoto] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [hasActiveModal, setHasActiveModal] = useState(false);
  const [isCanvasDragging, setIsCanvasDragging] = useState(false);
  const [canvasScale, setCanvasScale] = useState(1);

  // 保存到localStorage
  useEffect(() => {
    localStorage.setItem('celebration_photos', JSON.stringify(photos));
  }, [photos]);

  // 添加照片（带覆盖检测）
  const addPhoto = (photo) => {
    const adjustedPhoto = findNonOverlappingPosition(photo, photos);
    setPhotos(prev => [...prev, adjustedPhoto]);
    playCamera();
  };

  // 更新照片（带覆盖检测）
  const updatePhoto = (id, updater) => {
    setPhotos(prev => prev.map(p => {
      if (p.id === id) {
        const updated = { ...p, ...updater };

        // 如果是位置更新，检查是否覆盖其他照片
        if (updater.x !== undefined || updater.y !== undefined) {
          const photosToMove = checkAndResolveOverlap(updated, prev);

          // 异步移动被覆盖的照片
          if (photosToMove.length > 0) {
            setTimeout(() => {
              setPhotos(current => current.map(cp => {
                const moveInfo = photosToMove.find(m => m.id === cp.id);
                return moveInfo ? moveInfo.newPosition : cp;
              }));
            }, 100);
          }
        }

        return updated;
      }
      return p;
    }));

    // 同步更新activePhoto
    if (activePhoto && activePhoto.id === id) {
      setActivePhoto(prev => ({ ...prev, ...updater }));
    }
  };

  // 删除照片
  const deletePhoto = (id) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  // 处理墙点击（上传）
  const handleWallClick = (e) => {
    if (e.target.classList.contains('photo-wall') && !hasActiveModal && !isCanvasDragging) {
      setIsUploadOpen(true);
    }
  };

  return {
    // 状态
    photos,
    activePhoto,
    isUploadOpen,
    hasActiveModal,
    isCanvasDragging,
    canvasScale,

    // 状态设置器
    setActivePhoto,
    setIsUploadOpen,
    setHasActiveModal,
    setIsCanvasDragging,
    setCanvasScale,

    // 操作方法
    addPhoto,
    updatePhoto,
    deletePhoto,
    handleWallClick
  };
};
