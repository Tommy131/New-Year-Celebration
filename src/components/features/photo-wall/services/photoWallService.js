import { socketEventManager } from '../../../../services/socketEventManager';
import { SOCKET_URL } from '../../../../services/socket';

/**
 * 照片墙Socket服务
 */
class PhotoWallService {
  /**
   * 上传照片
   */
  async uploadPhoto(file, time, thoughts, x, y) {
    try {
      // 1. 上传文件到服务器
      const formData = new FormData();
      formData.append('photo', file);

      const response = await fetch(`${SOCKET_URL}/api/upload-photo`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('上传文件失败');
      }

      const { url, md5 } = await response.json();

      // 2. 将相对URL转换为完整URL
      const fullUrl = url.startsWith('http') ? url : `${SOCKET_URL}${url}`;

      // 3. 通过Socket保存照片信息
      socketEventManager.emit('upload_photo', { url: fullUrl, time, thoughts, x, y, md5 });

      return { success: true };
    } catch (error) {
      console.error('Upload photo error:', error);
      throw error;
    }
  }

  /**
   * 更新照片
   */
  updatePhoto(id, updates) {
    socketEventManager.emit('update_photo', { id, updates });
  }

  /**
   * 删除照片
   */
  deletePhoto(id, url, reason) {
    socketEventManager.emit('delete_photo', { id, url, reason });
  }

  /**
   * 标记违规 (管理员)
   */
  violatePhoto(id, isViolated, reason) {
    socketEventManager.emit('violate_photo', { id, isViolated, reason });
  }

  /**
   * 点赞照片
   */
  likePhoto(id) {
    socketEventManager.emit('like_photo', { id });
  }

  /**
   * 添加评论
   */
  addComment(photoId, text) {
    socketEventManager.emit('add_photo_comment', { photoId, text });
  }

  /**
   * 删除评论
   */
  deleteComment(photoId, commentId) {
    socketEventManager.emit('delete_photo_comment', { photoId, commentId });
  }
}

export const photoWallService = new PhotoWallService();
