/**
 * 设备指纹生成工具
 * 用于唯一标识用户的浏览器/设备，支持多标签页同时登录，但不同设备会被强制登出
 */

/**
 * 生成浏览器指纹
 * @returns {string} 浏览器唯一标识符
 */
export const generateFingerprint = () => {
  // 1. 从 localStorage 获取或生成浏览器 ID
  let browserId = localStorage.getItem('user_browser_id');
  if (!browserId) {
    browserId = 'br_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('user_browser_id', browserId);
  }

  // 2. 收集浏览器特征
  const features = [
    navigator.userAgent.substring(0, 50), // User Agent (截取前50字符)
    navigator.language,                    // 语言
    screen.colorDepth,                     // 色深
    screen.width + 'x' + screen.height,   // 屏幕分辨率
    window.location.hostname,              // 主机名
    new Date().getTimezoneOffset()         // 时区偏移
  ].join('|');

  // 3. 组合浏览器 ID 和特征
  return `${browserId}:${features}`;
};

/**
 * 获取浏览器 ID（不包含特征）
 * @returns {string} 浏览器 ID
 */
export const getBrowserId = () => {
  let browserId = localStorage.getItem('user_browser_id');
  if (!browserId) {
    browserId = 'br_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('user_browser_id', browserId);
  }
  return browserId;
};

/**
 * 清除浏览器指纹（登出时调用）
 */
export const clearFingerprint = () => {
  // 注意：不清除 browser_id，只清除认证相关的数据
  // 这样同一浏览器重新登录时仍然使用相同的 browser_id
};
