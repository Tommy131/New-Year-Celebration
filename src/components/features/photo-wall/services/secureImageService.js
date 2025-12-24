import { fetchSecureImage } from '../../../../utils/secureFetcher';
import { logger } from '../../../../utils/logger';

/**
 * 安全图片加载服务
 * 通过 fetch 获取图片数据并转换为 Blob URL，防止直接暴露原始图片地址
 */
class SecureImageService {
  constructor() {
    this.blobCache = new Map(); // url -> blobUrl
  }

  /**
   * 加载图片并返回 Blob URL
   * @param {string} url 原始图片地址
   * @returns {Promise<string>} Blob URL
   */
  async getSecureUrl(url) {
    if (!url) return '';

    // 如果已经在缓存中，且对应的 Blob URL 仍然有效，则直接返回
    if (this.blobCache.has(url)) {
      return this.blobCache.get(url);
    }

    try {
      // 使用统一的安全获取工具
      const blobUrl = await fetchSecureImage(url);

      this.blobCache.set(url, blobUrl);
      return blobUrl;
    } catch (error) {
      logger.error('SecureImageService Error:', error);
      return ''; // 如果失败，返回空字符串，不再降级回原始 URL，避免 404
    }
  }


  /**
   * 释放特定的 Blob URL
   * @param {string} url 原始图片地址
   */
  revokeUrl(url) {
    if (this.blobCache.has(url)) {
      const blobUrl = this.blobCache.get(url);
      URL.revokeObjectURL(blobUrl);
      this.blobCache.delete(url);
    }
  }

  /**
   * 释放所有缓存的 Blob URL
   */
  clearCache() {
    this.blobCache.forEach((blobUrl) => {
      URL.revokeObjectURL(blobUrl);
    });
    this.blobCache.clear();
  }
}

export const secureImageService = new SecureImageService();
