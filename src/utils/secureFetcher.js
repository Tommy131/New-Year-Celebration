import { logger } from './logger';
import { SOCKET_URL } from '../services/socket';

/**
 * 安全资源获取工具
 * 用于获取受保护的图片资源（Blob）并转换为 ObjectURL，隐藏原始路径
 */
export const fetchSecureImage = async (originalUrl) => {
    // 1. 如果已经是 Blob 或 Data URL，直接返回
    if (!originalUrl || originalUrl.startsWith('blob:') || originalUrl.startsWith('data:')) {
        return originalUrl;
    }

    // 2. 提取相对路径
    const newPrefix = '/api/secure/photos/';
    let relativePath;

    if (originalUrl.includes(newPrefix)) {
        relativePath = originalUrl.substring(originalUrl.indexOf(newPrefix) + newPrefix.length);
    } else {
        // 尝试从路径中抓取最后两个部分 (id/filename)
        const parts = originalUrl.split('/');
        if (parts.length >= 2) {
            relativePath = `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
        } else {
            relativePath = originalUrl.split('/').pop() || '';
        }
    }

    if (!relativePath) return originalUrl;
    relativePath = relativePath.split('?')[0];

    // 3. 获取认证 Token
    const authData = localStorage.getItem('userAuth');
    if (!authData) {
        logger.warn('未找到认证信息，无法加载受保护图片:', filename);
        return originalUrl; // 尝试直接加载（可能会 404/403）
    }

    let token;
    try {
        const parsedAuth = JSON.parse(authData);
        token = parsedAuth.token;
    } catch (e) {
        logger.error('认证信息解析失败');
        return originalUrl;
    }

    if (!token) {
        return originalUrl;
    }

    // 4. 请求受保护的 API
    // 优先使用 fetch() 以获得最佳安全性 (Blob 对象，隐藏原始路径)
    const endpoint = `${SOCKET_URL}/api/secure/photos/${relativePath}`;

    try {
        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }

        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } catch (error) {
        // 5. 备选方案：如果 fetch 失败（例如跨域限制或内存不足），则使用带 token 的 URL 直接加载
        // 由于后端已支持 token 参数，这能确保图片依然受保护且能显示
        logger.warn('Secure fetch failed, falling back to query param:', error.message);
        const separator = endpoint.includes('?') ? '&' : '?';
        return `${endpoint}${separator}token=${token}`;
    }
};
