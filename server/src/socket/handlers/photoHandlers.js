import { database } from '../../database.js';
import { deletePhotoFile, getFilenameFromUrl } from '../../utils/photoUpload.js';
import { activeSessions } from '../state.js';

export const setupPhotoHandlers = (io, socket) => {
  // 获取所有照片
  socket.on('get_photos', () => {
    try {
      const user = socket.userData;
      const photos = database.getAllPhotos(user?.uuid);
      socket.emit('initial_photos', photos);
    } catch (error) {
      console.error('Error getting photos:', error);
      socket.emit('error', { message: '获取照片失败' });
    }
  });

  // 上传照片
  socket.on('upload_photo', (data) => {
    try {
      const { url, time, thoughts, x, y, md5 } = data;
      const user = socket.userData;

      if (!user) {
        socket.emit('error', { message: '未登录' });
        return;
      }

      // 创建照片
      const photo = database.createPhoto(
        user.uuid,
        user.username,
        url,
        time,
        thoughts,
        x,
        y,
        md5
      );

      // 广播给所有用户
      io.emit('photo_added', photo);
    } catch (error) {
      console.error('Error uploading photo:', error);
      socket.emit('error', { message: '上传照片失败' });
    }
  });

  // 更新照片
  socket.on('update_photo', (data) => {
    try {
      const { id, updates } = data;
      const user = socket.userData;

      if (!user) {
        socket.emit('error', { message: '未登录' });
        return;
      }

      // 获取当前照片
      const photo = database.getPhotoById(id);
      if (!photo) {
        socket.emit('error', { message: '照片不存在' });
        return;
      }

      // 权限检查：所有者或管理员
      const isAdmin = user.role === 'admin' || user.role === 'root';
      if (photo.user_uuid !== user.uuid && !isAdmin) {
        socket.emit('error', { message: '无权操作此照片' });
        return;
      }

      // 更新数据库
      database.updatePhoto(id, updates);

      // 广播给所有用户
      io.emit('photo_updated', { id, updates });
    } catch (error) {
      console.error('Error updating photo:', error);
      socket.emit('error', { message: '更新照片失败' });
    }
  });

  // 删除照片
  socket.on('delete_photo', (data) => {
    try {
      const { id, url } = data;
      const user = socket.userData;

      if (!user) {
        socket.emit('error', { message: '未登录' });
        return;
      }

      // 获取当前照片
      const photo = database.getPhotoById(id);
      if (!photo) {
        // 如果数据库没有但请求了删除，可能已经删了，但也清理一下文件（自愈逻辑）
        if (url) {
          if (database.countPhotosByUrl(url) === 0) {
            const filename = getFilenameFromUrl(url);
            deletePhotoFile(filename);
          }
        }
        return;
      }

      // 权限检查：所有者或管理员
      const isAdmin = user.role === 'admin' || user.role === 'root';
      if (photo.user_uuid !== user.uuid && !isAdmin) {
        socket.emit('error', { message: '无权删除此照片' });
        return;
      }

      // 1. 删除数据库记录
      database.deletePhoto(id);

      // 2. 引用计数检查：只有当物理文件不再被任何数据库记录引用时才执行物理删除
      if (url) {
        const remainingCount = database.countPhotosByUrl(url);
        if (remainingCount === 0) {
          const filename = getFilenameFromUrl(url);
          deletePhotoFile(filename);
        }
      }

      // 3. 广播给所有用户
      io.emit('photo_deleted', { id });

      // 如果有原因且是管理员操作，通知作者
      if (data.reason && isAdmin && photo.user_uuid !== user.uuid) {
        const targetSocketId = activeSessions.get(photo.user_uuid);
        if (targetSocketId) {
          io.to(targetSocketId).emit('error', {
            message: `您的照片已被管理人员删除。原因: ${data.reason}`,
            title: '内容违规提示'
          });
        }
      }

      // 广播给所有用户
      io.emit('photo_deleted', { id });
    } catch (error) {
      console.error('Error deleting photo:', error);
      socket.emit('error', { message: '删除照片失败' });
    }
  });

  // 点赞照片
  socket.on('like_photo', (data) => {
    try {
      const { id } = data;
      const user = socket.userData;

      if (!user) {
        socket.emit('error', { message: '请先登录' });
        return;
      }

      // 切换点赞状态
      const result = database.togglePhotoLike(id, user.uuid);

      // 获取最新点赞数
      const photo = database.getPhotoById(id);

      // 通知发起者点赞状态变更
      socket.emit('photo_liked_status', {
        id,
        isLikedByMe: result.liked,
        likes: photo.likes
      });

      // 广播给所有人最新的点赞数
      io.emit('photo_liked', { id, likes: photo.likes });
    } catch (error) {
      console.error('Error liking photo:', error);
      socket.emit('error', { message: '点赞失败' });
    }
  });

  // 添加评论
  socket.on('add_photo_comment', (data) => {
    try {
      const { photoId, text } = data;
      const user = socket.userData;

      if (!user) {
        socket.emit('error', { message: '未登录' });
        return;
      }

      // 添加评论
      const comment = database.addPhotoComment(
        photoId,
        user.uuid,
        user.username,
        text
      );

      // 广播给所有用户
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
      console.error('Error adding comment:', error);
      socket.emit('error', { message: '添加评论失败' });
    }
  });

  // 删除评论
  socket.on('delete_photo_comment', (data) => {
    try {
      const { photoId, commentId } = data;
      const user = socket.userData;

      if (!user) {
        socket.emit('error', { message: '未登录' });
        return;
      }

      const comment = database.getCommentById(commentId);
      if (!comment) {
        socket.emit('error', { message: '评论不存在' });
        return;
      }

      // 权限检查：评论者本人或管理员
      const isAdmin = user.role === 'admin' || user.role === 'root';
      if (comment.user_uuid !== user.uuid && !isAdmin) {
        socket.emit('error', { message: '没有权限删除此评论' });
        return;
      }

      database.deletePhotoComment(commentId);

      // 广播给所有人
      io.emit('photo_comment_deleted', { photoId, commentId });
    } catch (error) {
      console.error('Error deleting comment:', error);
      socket.emit('error', { message: '删除评论失败' });
    }
  });

  // 标记照片违规 (管理员)
  socket.on('violate_photo', (data) => {
    try {
      const { id, isViolated, reason } = data;
      const user = socket.userData;

      if (!user || (user.role !== 'admin' && user.role !== 'root')) {
        socket.emit('error', { message: '无权进行此操作' });
        return;
      }

      const photo = database.getPhotoById(id);
      if (!photo) return;

      // 更新数据库
      database.updatePhoto(id, {
        is_violated: isViolated ? 1 : 0,
        violation_reason: isViolated ? reason : null
      });

      // 通知作者
      if (isViolated && reason && photo.user_uuid !== user.uuid) {
        const targetSocketId = activeSessions.get(photo.user_uuid);
        if (targetSocketId) {
          io.to(targetSocketId).emit('error', {
            message: `您的照片被标记为违规。原因: ${reason}`,
            title: '内容违规提示'
          });
        }
      }

      // 广播更新
      io.emit('photo_updated', {
        id,
        updates: {
          isViolated,
          violationReason: isViolated ? reason : null
        }
      });
    } catch (error) {
      console.error('Error violating photo:', error);
      socket.emit('error', { message: '操作失败' });
    }
  });
};
