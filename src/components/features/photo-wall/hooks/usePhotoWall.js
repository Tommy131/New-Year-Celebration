import { useState, useEffect, useRef } from 'react';
import { useSocketEvent } from '../../../../hooks/useSocketEvent';
import { socketEventManager } from '../../../../services/socketEventManager';
import { photoWallService } from '../services/photoWallService';
import { findNonOverlappingPosition } from '../utils/photoOverlapUtils';
import { logger } from '../../../../utils/logger';

/**
 * 照片墙状态管理Hook（对接后端）
 */
export const usePhotoWall = (currentUserId, playCamera) => {
  const [photos, setPhotos] = useState([]);
  const [activePhoto, setActivePhoto] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [hasActiveModal, setHasActiveModal] = useState(false);
  const [isCanvasDragging, setIsCanvasDragging] = useState(false);
  const [canvasScale, setCanvasScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [highlightedPhotoId, setHighlightedPhotoId] = useState(null);
  const [showFlash, setShowFlash] = useState(false);

  // 照片墙事件处理器
  const photoEventHandlers = {
    'initial_photos': (serverPhotos) => {
      logger.log('📸 收到照片列表:', serverPhotos?.length || 0, '张');
      setPhotos(Array.isArray(serverPhotos) ? serverPhotos : []);
      setIsLoading(false);
    },

    'photo_added': (photo) => {
      logger.log('📸 新照片添加:', photo.id);
      setPhotos(prev => [...prev, { ...photo, isNew: true }]);

      // 仅对发布者生效：播放音效和显示闪光灯
      if (photo.userId === currentUserId) {
        playCamera();
        setShowFlash(true);
        setTimeout(() => setShowFlash(false), 800);
      }
    },

    'photo_updated': ({ id, updates }) => {
      setPhotos(prev => prev.map(p =>
        p.id === id ? { ...p, ...updates } : p
      ));

      // 同步更新activePhoto
      setActivePhoto(prev =>
        prev && prev.id === id ? { ...prev, ...updates } : prev
      );
    },

    'photo_deleted': ({ id }) => {
      setPhotos(prev => prev.filter(p => p.id !== id));

      // 如果删除的是当前查看的照片，关闭查看器
      setActivePhoto(prev =>
        prev && prev.id === id ? null : prev
      );
    },

    'photo_liked': ({ id, likes }) => {
      setPhotos(prev => prev.map(p =>
        p.id === id ? { ...p, likes } : p
      ));

      // 同步更新activePhoto
      setActivePhoto(prev =>
        prev && prev.id === id
          ? { ...prev, likes }
          : prev
      );
    },

    'photo_liked_status': ({ id, isLikedByMe, likes }) => {
      setPhotos(prev => prev.map(p =>
        p.id === id ? { ...p, isLikedByMe, likes } : p
      ));

      // 同步更新activePhoto
      setActivePhoto(prev =>
        prev && prev.id === id
          ? { ...prev, isLikedByMe, likes }
          : prev
      );
    },

    'photo_comment_added': ({ photoId, comment }) => {
      setPhotos(prev => prev.map(p =>
        p.id === photoId
          ? { ...p, comments: [...(p.comments || []), comment] }
          : p
      ));

      // 同步更新activePhoto
      setActivePhoto(prev =>
        prev && prev.id === photoId
          ? { ...prev, comments: [...(prev.comments || []), comment] }
          : prev
      );
    },

    'photo_comment_deleted': ({ photoId, commentId }) => {
      setPhotos(prev => prev.map(p =>
        p.id === photoId
          ? { ...p, comments: (p.comments || []).filter(c => c.id !== commentId) }
          : p
      ));

      // 同步更新activePhoto
      setActivePhoto(prev =>
        prev && prev.id === photoId
          ? { ...prev, comments: (prev.comments || []).filter(c => c.id !== commentId) }
          : prev
      );
    }
  };

  // 注册事件监听
  useSocketEvent(photoEventHandlers, [playCamera], 'photoWall');

  const fetchedRef = useRef(false);

  // 请求初始照片列表
  useEffect(() => {
    if (fetchedRef.current) return;

    logger.log('📤 请求照片列表...');
    socketEventManager.emit('get_photos');
    fetchedRef.current = true;
  }, []);

  // 添加照片（上传文件）
  const addPhoto = async (photoData) => {
    try {
      const { file, time, thoughts, x, y } = photoData;

      // 规避重叠：计算一个不重叠的位置
      const nonOverlappingPos = findNonOverlappingPosition({ x, y }, photos);

      // 上传到服务器（会自动广播）
      const result = await photoWallService.uploadPhoto(file, time, thoughts, nonOverlappingPos.x, nonOverlappingPos.y);

      // 关闭上传面板
      setIsUploadOpen(false);

      return result;
    } catch (error) {
      logger.error('Failed to upload photo:', error);
      throw error;
    }
  };

  // 更新照片
  const updatePhoto = (id, updates) => {
    // 如果更新了位置，执行位置校验
    if ('x' in updates || 'y' in updates) {
      const currentPhoto = photos.find(p => p.id === id);
      if (currentPhoto) {
        const otherPhotos = photos.filter(p => p.id !== id);
        const newPos = {
          x: updates.x !== undefined ? updates.x : currentPhoto.x,
          y: updates.y !== undefined ? updates.y : currentPhoto.y,
          scale: updates.scale !== undefined ? updates.scale : currentPhoto.scale
        };
        const nonOverlappingPos = findNonOverlappingPosition(newPos, otherPhotos);
        updates.x = nonOverlappingPos.x;
        updates.y = nonOverlappingPos.y;
      }
    }

    // 发送到服务器（会自动广播）
    photoWallService.updatePhoto(id, updates);
  };

  // 删除照片
  const deletePhoto = (id, reason) => {
    const photo = photos.find(p => p.id === id);
    if (photo) {
      // 发送到服务器（会自动广播）
      photoWallService.deletePhoto(id, photo.url, reason);
    }
  };

  // 标记违规 (管理员)
  const violatePhoto = (id, isViolated, reason) => {
    photoWallService.violatePhoto(id, isViolated, reason);
  };

  // 点赞照片
  const likePhoto = (id) => {
    photoWallService.likePhoto(id);
  };

  // 添加评论
  const addComment = (photoId, text) => {
    if (text.trim()) {
      photoWallService.addComment(photoId, text);
    }
  };

  // 删除评论
  const deleteComment = (photoId, commentId) => {
    photoWallService.deleteComment(photoId, commentId);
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
    isLoading,
    highlightedPhotoId,
    showFlash,

    // 状态设置器
    setActivePhoto,
    setIsUploadOpen,
    setHasActiveModal,
    setIsCanvasDragging,
    setCanvasScale,
    setHighlightedPhotoId,
    setShowFlash,

    // 操作方法
    addPhoto,
    updatePhoto,
    deletePhoto,
    violatePhoto,
    likePhoto,
    addComment,
    deleteComment,
    handleWallClick
  };
};

