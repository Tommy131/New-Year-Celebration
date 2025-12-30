/**
 * 照片墙业务逻辑层
 * 负责处理所有业务规则和逻辑判断，与UI完全解耦
 */

import { photoWallService } from '../services/photoWallService';
import { findNonOverlappingPosition } from '../utils/photoOverlapUtils';
import { logger } from '../../../../utils/logger';

/**
 * 照片墙业务逻辑类
 */
export class PhotoWallBusiness {
  /**
   * 验证照片删除权限
   * @param {Object} photo - 照片对象
   * @param {string} currentUserId - 当前用户ID
   * @param {boolean} isAdmin - 是否为管理员
   * @returns {Object} { canDelete: boolean, needsReason: boolean }
   */
  static validateDeletePermission(photo, currentUserId, isAdmin) {
    const isOwner = photo.userId === currentUserId;
    const canDelete = isOwner || isAdmin;

    // 管理员删除他人照片或删除违规照片需要填写理由
    const needsReason = isAdmin && (!isOwner || photo.isViolated);

    return { canDelete, needsReason };
  }

  /**
   * 验证批量删除权限
   * @param {Array} photos - 照片数组
   * @param {string} currentUserId - 当前用户ID
   * @param {boolean} isAdmin - 是否为管理员
   * @returns {Object} { canDelete: boolean, needsReason: boolean }
   */
  static validateBatchDeletePermission(photos, currentUserId, isAdmin) {
    if (!photos || photos.length === 0) {
      return { canDelete: false, needsReason: false };
    }

    const allOwnedByUser = photos.every(p => p.userId === currentUserId);
    const hasViolated = photos.some(p => p.isViolated);

    const canDelete = allOwnedByUser || isAdmin;
    const needsReason = isAdmin && (!allOwnedByUser || hasViolated);

    return { canDelete, needsReason };
  }

  /**
   * 验证照片违规标记权限
   * @param {Object} photo - 照片对象
   * @param {boolean} isAdmin - 是否为管理员
   * @returns {Object} { canViolate: boolean, needsReason: boolean }
   */
  static validateViolatePermission(photo, isAdmin) {
    if (!isAdmin) {
      return { canViolate: false, needsReason: false };
    }

    // 取消违规标记不需要理由，标记为违规需要理由
    const needsReason = !photo.isViolated;

    return { canViolate: true, needsReason };
  }

  /**
   * 处理照片上传
   * @param {Object} photoData - 照片数据
   * @param {Array} existingPhotos - 现有照片列表
   * @returns {Promise<Object>} 上传结果
   */
  static async handlePhotoUpload(photoData, existingPhotos) {
    try {
      const { file, time, thoughts, x, y } = photoData;

      // 计算不重叠的位置
      const nonOverlappingPos = findNonOverlappingPosition({ x, y }, existingPhotos);

      // 上传到服务器
      const result = await photoWallService.uploadPhoto(
        file,
        time,
        thoughts,
        nonOverlappingPos.x,
        nonOverlappingPos.y
      );

      logger.log('📸 照片上传成功:', result);
      return { success: true, data: result };
    } catch (error) {
      logger.error('📸 照片上传失败:', error);

      // 判断错误类型
      if (error.message?.includes('duplicate') || error.message?.includes('已存在')) {
        return {
          success: false,
          error: 'duplicate',
          message: '这张照片已经上传过了哦！'
        };
      }

      return {
        success: false,
        error: 'upload_failed',
        message: '抱歉，由于服务器繁忙或网络波动，照片未能成功上传。请稍后再试。'
      };
    }
  }

  /**
   * 处理照片位置更新
   * @param {string} photoId - 照片ID
   * @param {Object} updates - 更新数据
   * @param {Array} allPhotos - 所有照片列表
   * @returns {Object} 处理后的更新数据
   */
  static handlePhotoPositionUpdate(photoId, updates, allPhotos) {
    // 如果没有位置更新，直接返回
    if (!('x' in updates || 'y' in updates)) {
      return updates;
    }

    const currentPhoto = allPhotos.find(p => p.id === photoId);
    if (!currentPhoto) {
      logger.warn('照片不存在:', photoId);
      return updates;
    }

    // 计算新位置
    const otherPhotos = allPhotos.filter(p => p.id !== photoId);
    const newPos = {
      x: updates.x !== undefined ? updates.x : currentPhoto.x,
      y: updates.y !== undefined ? updates.y : currentPhoto.y,
      scale: updates.scale !== undefined ? updates.scale : currentPhoto.scale
    };

    // 防止重叠
    const nonOverlappingPos = findNonOverlappingPosition(newPos, otherPhotos);

    return {
      ...updates,
      x: nonOverlappingPos.x,
      y: nonOverlappingPos.y
    };
  }

  /**
   * 处理照片删除
   * @param {string} photoId - 照片ID
   * @param {Array} allPhotos - 所有照片列表
   * @param {string} reason - 删除理由（可选）
   * @returns {Promise<void>}
   */
  static async handlePhotoDelete(photoId, allPhotos, reason = null) {
    const photo = allPhotos.find(p => p.id === photoId);
    if (!photo) {
      logger.warn('照片不存在:', photoId);
      return;
    }

    await photoWallService.deletePhoto(photoId, reason);
    logger.log('📸 照片删除成功:', photoId);
  }

  /**
   * 处理批量照片删除
   * @param {Array} photos - 要删除的照片数组
   * @param {string} reason - 删除理由（可选）
   * @returns {Promise<void>}
   */
  static async handleBatchPhotoDelete(photos, reason = null) {
    if (!photos || photos.length === 0) return;

    const deletePromises = photos.map(photo =>
      photoWallService.deletePhoto(photo.id, reason)
    );

    await Promise.all(deletePromises);
    logger.log('📸 批量删除成功:', photos.length, '张');
  }

  /**
   * 处理照片违规标记
   * @param {string} photoId - 照片ID
   * @param {boolean} isViolated - 是否违规
   * @param {string} reason - 违规理由（可选）
   * @returns {Promise<void>}
   */
  static async handlePhotoViolate(photoId, isViolated, reason = null) {
    await photoWallService.violatePhoto(photoId, isViolated, reason);
    logger.log('📸 照片违规标记更新:', photoId, isViolated);
  }

  /**
   * 处理照片点赞
   * @param {string} photoId - 照片ID
   * @returns {Promise<void>}
   */
  static async handlePhotoLike(photoId) {
    await photoWallService.likePhoto(photoId);
  }

  /**
   * 处理评论添加
   * @param {string} photoId - 照片ID
   * @param {string} text - 评论内容
   * @returns {Promise<void>}
   */
  static async handleCommentAdd(photoId, text) {
    const trimmedText = text?.trim();
    if (!trimmedText) {
      logger.warn('评论内容为空');
      return;
    }

    await photoWallService.addComment(photoId, trimmedText);
  }

  /**
   * 处理评论删除
   * @param {string} photoId - 照片ID
   * @param {string} commentId - 评论ID
   * @returns {Promise<void>}
   */
  static async handleCommentDelete(photoId, commentId) {
    await photoWallService.deleteComment(photoId, commentId);
  }

  /**
   * 生成删除确认信息
   * @param {Array|Object} photoOrPhotos - 照片或照片数组
   * @returns {Object} { title: string, message: string }
   */
  static generateDeleteConfirmation(photoOrPhotos) {
    const isArray = Array.isArray(photoOrPhotos);
    const count = isArray ? photoOrPhotos.length : 1;

    return {
      title: count > 1
        ? `确定删除选中的 ${count} 张照片？`
        : '确定删除照片？',
      message: '删除后照片将无法找回，所有人的点赞和评论也会一并消失哦。'
    };
  }

  /**
   * 生成违规标记确认信息
   * @param {Object} photo - 照片对象
   * @returns {Object} { title: string, statusLabel: string }
   */
  static generateViolateConfirmation(photo) {
    return {
      title: photo.isViolated ? '取消违规标记？' : '标记为违规内容？',
      statusLabel: photo.isViolated ? '取消封禁' : '内容封禁'
    };
  }

  /**
   * 判断是否需要播放相机音效
   * @param {Object} photo - 新添加的照片
   * @param {string} currentUserId - 当前用户ID
   * @returns {boolean}
   */
  static shouldPlayCameraSound(photo, currentUserId) {
    return photo.userId === currentUserId;
  }

  /**
   * 判断是否可以点击墙面上传
   * @param {boolean} hasActiveModal - 是否有活动模态框
   * @param {boolean} isCanvasDragging - 画布是否正在拖拽
   * @returns {boolean}
   */
  static canClickWallToUpload(hasActiveModal, isCanvasDragging) {
    return !hasActiveModal && !isCanvasDragging;
  }

  /**
   * 计算屏幕中心点相对于画布的坐标
   * @param {HTMLElement} canvasElement - 画布元素
   * @param {number} canvasScale - 画布缩放比例
   * @param {Object} canvasPosition - 画布位置偏移 { x, y }
   * @returns {Object} { x: number, y: number } 画布坐标
   */
  static calculateScreenCenterPosition(canvasElement, canvasScale = 1, canvasPosition = { x: 0, y: 0 }) {
    if (!canvasElement) {
      // 如果无法获取画布元素，返回画布中心区域
      return {
        x: 2000,
        y: 1250
      };
    }

    // 获取画布的边界矩形
    const rect = canvasElement.getBoundingClientRect();

    // 计算屏幕中心点
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;

    // 计算屏幕中心点相对于画布的坐标（考虑缩放和画布偏移）
    const canvasCenterX = (screenCenterX - rect.left - canvasPosition.x) / canvasScale;
    const canvasCenterY = (screenCenterY - rect.top - canvasPosition.y) / canvasScale;

    // 确保坐标在画布范围内
    const x = Math.max(100, Math.min(3900, canvasCenterX));
    const y = Math.max(100, Math.min(2400, canvasCenterY));

    logger.log('📍 屏幕中心位置:', { x, y, scale: canvasScale, canvasPosition });

    return { x, y };
  }
}

