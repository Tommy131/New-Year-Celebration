import { database } from '../../database.js';
import { activeSessions } from '../state.js';
import { logger } from '../../utils/logger.js';
import { photoService } from '../../services/photoService.js';

/**
 * 照片墙相关 Socket 事件处理器
 */
export const setupPhotoHandlers = (io, socket) => {

  // --- 1. 哈希校验 (秒传逻辑) ---
  socket.on('check_photo_md5', (data) => {
    try {
      const { md5 } = data;
      if (!md5) return socket.emit('md5_check_result', { exists: false });

      const existingPhoto = database.getPhotoByMd5(md5);
      if (existingPhoto) {
        socket.emit('md5_check_result', {
          exists: true,
          filename: existingPhoto.url,
          photoId: existingPhoto.id
        });
      } else {
        socket.emit('md5_check_result', { exists: false });
      }
    } catch (error) {
      logger.error('Error checking MD5', error, 'PHOTO');
      socket.emit('md5_check_result', { exists: false, error: error.message });
    }
  });

  // --- 2. 获取照片列表 ---
  socket.on('get_photos', () => {
    try {
      const photosWithData = photoService.getPhotosWithData(socket.userData?.uuid);
      socket.emit('initial_photos', photosWithData);
    } catch (error) {
      logger.error('Error getting photos', error, 'PHOTO');
      socket.emit('error', { message: '获取照片失败' });
    }
  });

  // --- 3. 发布新照片 ---
  socket.on('upload_photo', (data) => {
    const user = socket.userData;
    if (!user) return socket.emit('error', { message: '未登录' });

    try {
      const photo = photoService.saveUploadedPhoto(user, data);
      io.emit('photo_added', photo);

      if (process.env.NODE_ENV !== 'production') {
        logger.info(`New photo added by ${user.username}`, 'PHOTO');
      }
    } catch (error) {
      logger.error('Error publishing photo', error, 'PHOTO');
      socket.emit('error', { message: error.message === 'MISSING_FILENAME' ? '缺少文件信息' : '发布失败' });
    }
  });

  // --- 4. 修改照片属性 ---
  socket.on('update_photo', (data) => {
    const user = socket.userData;
    if (!user) return socket.emit('error', { message: '未登录' });

    try {
      const { id, updates } = data;
      const photo = database.getPhotoById(id);
      if (!photo) return socket.emit('error', { message: '照片不存在' });

      // 权限检查：作者或管理员
      const isAdmin = user.role === 'admin' || user.role === 'root';
      if (photo.user_uuid !== user.uuid && !isAdmin) {
        return socket.emit('error', { message: '无权操作此照片' });
      }

      database.updatePhoto(id, updates);
      io.emit('photo_updated', { id, updates });
    } catch (error) {
      logger.error('Error updating photo', error, 'PHOTO');
      socket.emit('error', { message: '更新失败' });
    }
  });

  // --- 5. 删除照片 ---
  socket.on('delete_photo', (data) => {
    const user = socket.userData;
    if (!user) return socket.emit('error', { message: '未登录' });

    try {
      const { id, reason } = data;
      const isAdmin = user.role === 'admin' || user.role === 'root';

      const photo = photoService.deletePhoto(id, user, isAdmin);
      if (!photo) return;

      io.emit('photo_deleted', { id });

      // 如果是管理操作，通知原作者
      if (reason && isAdmin && photo.user_uuid !== user.uuid) {
        const targetSocketId = activeSessions.get(photo.user_uuid);
        if (targetSocketId) {
          io.to(targetSocketId).emit('error', {
            message: `您的照片已被管理人员删除。原因: ${reason}`,
            title: '内容调节提示'
          });
        }
      }
    } catch (error) {
      logger.error('Error deleting photo', error, 'PHOTO');
      socket.emit('error', { message: error.message === 'PERMISSION_DENIED' ? '无权删除' : '删除失败' });
    }
  });

  // --- 6. 互动交流 (点赞/评论) ---
  socket.on('like_photo', (data) => {
    const user = socket.userData;
    if (!user) return socket.emit('error', { message: '请先登录' });

    try {
      const { id } = data;
      const result = database.togglePhotoLike(id, user.uuid);
      const photo = database.getPhotoById(id);

      socket.emit('photo_liked_status', { id, isLikedByMe: result.liked, likes: photo.likes });
      io.emit('photo_liked', { id, likes: photo.likes });
    } catch (error) {
      logger.error('Error liking photo', error, 'PHOTO');
    }
  });

  socket.on('add_photo_comment', (data) => {
    const user = socket.userData;
    if (!user) return socket.emit('error', { message: '未登录' });

    try {
      const { photoId, text } = data;
      const comment = database.addPhotoComment(photoId, user.uuid, user.username, text);

      io.emit('photo_comment_added', {
        photoId,
        comment: {
          id: comment.id,
          userUuid: comment.userUuid,
          username: comment.username,
          text: comment.text,
          createdAt: comment.created_at
        }
      });
    } catch (error) {
      logger.error('Error adding comment', error, 'PHOTO');
    }
  });

  socket.on('delete_photo_comment', ({ photoId, commentId }) => {
    const user = socket.userData;
    if (!user) return;

    try {
      const comment = database.getCommentById(commentId);
      if (!comment) return;

      const isAdmin = user.role === 'admin' || user.role === 'root';
      if (comment.user_uuid !== user.uuid && !isAdmin) return;

      database.deletePhotoComment(commentId);
      io.emit('photo_comment_deleted', { photoId, commentId });
    } catch (error) {
      logger.error('Error deleting comment', error, 'PHOTO');
    }
  });

  // --- 7. 管理操作 (标记违规) ---
  socket.on('violate_photo', ({ id, isViolated, reason }) => {
    const user = socket.userData;
    const isAdmin = user && (user.role === 'admin' || user.role === 'root');
    if (!isAdmin) return socket.emit('error', { message: '权限不足' });

    try {
      const photo = database.getPhotoById(id);
      if (!photo) return;

      photoService.setViolation(id, isViolated, reason);

      if (isViolated && reason && photo.user_uuid !== user.uuid) {
        const targetSocketId = activeSessions.get(photo.user_uuid);
        if (targetSocketId) {
          io.to(targetSocketId).emit('error', {
            message: `您的照片被标记为违规。原因: ${reason}`,
            title: '违规审核提示'
          });
        }
      }

      io.emit('photo_updated', {
        id,
        updates: { isViolated, violationReason: isViolated ? reason : null }
      });
    } catch (error) {
      logger.error('Error marking violation', error, 'PHOTO');
    }
  });
};
