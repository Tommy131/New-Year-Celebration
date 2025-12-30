import { socketEventManager } from '../../../../services/socketEventManager';
import { SOCKET_URL } from '../../../../services/socket';
import { logger } from '../../../../utils/logger';

/**
 * 照片墙Socket服务
 */
class PhotoWallService {
  /**
   * 上传照片（带 MD5 去重）
   */
  async uploadPhoto(file, time, thoughts, x, y) {
    try {
      // 1. 计算文件 MD5
      logger.log('[PhotoWall] Calculating file hash...');
      const md5 = await this.calculateFileMD5(file);
      logger.log('[PhotoWall] File MD5:', md5);

      // 2. 检查 MD5 是否已存在
      const checkResult = await this.checkPhotoMD5(md5);

      let uploadData;

       if (checkResult.exists) {
         // MD5 已存在，直接复用
         logger.log('[PhotoWall] Photo already exists, reusing:', checkResult.filename);
         uploadData = checkResult;
       } else {
         // MD5 不存在，上传新文件
         logger.log('[PhotoWall] Uploading new file...');

         // 2a. 获取 CSRF Token
         let csrfToken = '';
         try {
           const csrfResponse = await fetch(`${SOCKET_URL}/api/csrf-token`, { credentials: 'include' });
           if (csrfResponse.ok) {
             const data = await csrfResponse.json();
             csrfToken = data.csrfToken;
           }
         } catch (e) {
           logger.warn('[PhotoWall] Failed to fetch CSRF token', e);
         }

         const formData = new FormData();
         formData.append('photo', file);

         const response = await fetch(`${SOCKET_URL}/api/upload-photo`, {
           method: 'POST',
           body: formData,
           headers: {
             'X-CSRF-Token': csrfToken
           },
           credentials: 'include' // 必须包含以携带 CSRF Cookie
         });

         if (!response.ok) {
           const errorData = await response.json().catch(() => ({}));
           throw new Error(errorData.message || '上传文件失败');
         }

         uploadData = await response.json();
         logger.log('[PhotoWall] Upload successful:', uploadData.photoId);
       }

       // 3. 通过Socket保存照片信息（发送完整的元数据）
       socketEventManager.emit('upload_photo', {
         ...uploadData,
         time,
         thoughts,
         x,
         y,
         md5
       });

      return { success: true, isDuplicate: checkResult.exists };
    } catch (error) {
      logger.error('Upload photo error:', error);
      throw error;
    }
  }

  /**
   * 计算文件哈希（兼容版本）
   */
  async calculateFileMD5(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target.result;

          // 方法1: 尝试使用 Web Crypto API (HTTPS 环境)
          if (window.crypto && window.crypto.subtle) {
            try {
              const hashBuffer = await window.crypto.subtle.digest('SHA-256', arrayBuffer);
              const hashArray = Array.from(new Uint8Array(hashBuffer));
              const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
              resolve(hashHex);
              return;
            } catch (cryptoError) {
              logger.warn('[PhotoWall] Crypto API failed, using fallback:', cryptoError);
            }
          }

          // 方法2: 降级方案 - 使用简单哈希
          const bytes = new Uint8Array(arrayBuffer);
          let hash = 0;

          // 使用 FNV-1a 哈希算法
          const FNV_PRIME = 0x01000193;
          let fnvHash = 0x811c9dc5;

          for (let i = 0; i < bytes.length; i++) {
            fnvHash ^= bytes[i];
            fnvHash = Math.imul(fnvHash, FNV_PRIME);
          }

          // 转换为十六进制字符串（64位）
          const hashHex = (fnvHash >>> 0).toString(16).padStart(8, '0') +
                         file.size.toString(16).padStart(8, '0') +
                         file.lastModified.toString(16).padStart(16, '0');

          logger.log('[PhotoWall] Using fallback hash algorithm');
          resolve(hashHex);
        } catch (error) {
          logger.error('[PhotoWall] Hash calculation failed:', error);
          reject(error);
        }
      };

      reader.onerror = () => {
        logger.error('[PhotoWall] File read error:', reader.error);
        reject(reader.error);
      };

      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * 检查 MD5 是否已存在
   */
  async checkPhotoMD5(md5) {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve({ exists: false });
      }, 5000); // 5秒超时

      const handler = (result) => {
        clearTimeout(timeout);
        socketEventManager.off('md5_check_result', handler);
        resolve(result);
      };

      socketEventManager.on('md5_check_result', handler);
      socketEventManager.emit('check_photo_md5', { md5 });
    });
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

