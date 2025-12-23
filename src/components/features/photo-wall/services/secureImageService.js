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
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      this.blobCache.set(url, blobUrl);
      return blobUrl;
    } catch (error) {
      console.error('SecureImageService Error:', error);
      return url; // 降级处理：返回原始 URL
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
