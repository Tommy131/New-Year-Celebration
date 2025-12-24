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

    // 2. 提取文件名
    // 假设原始 URL 格式为完整 URL
    let filename = originalUrl.split('/').pop();
    if (!filename) return originalUrl;

    // 处理可能的 URL 参数
    filename = filename.split('?')[0];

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
    // 注意：这里假设 API 路径与 Server 端配置一致 (/api/secure/photos/:filename)
    // 使用 SOCKET_URL 确保在跨域部署时也能正确连接后端
    const endpoint = `${SOCKET_URL}/api/secure/photos/${filename}`;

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
        logger.error('受保护图片加载失败:', error);
        return originalUrl;
    }
};
