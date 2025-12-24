/**
 * 前端后端连接配置文件 (Entry Point for Backend Connection)
 *
 * 此文件是配置后端服务器地址的唯一入口。
 * 无论是在本地开发还是生产环境部署，均可在此处进行快速调整。
 */

const getBackendURL = () => {
    // 1. 环境变量优先级最高 (Vite 环境变量 VITE_SOCKET_URL)
    const envUrl = import.meta.env.VITE_SOCKET_URL;
    if (envUrl) return envUrl;

    // 2. 开发环境自动检测
    if (import.meta.env.DEV) {
        const hostname = window.location.hostname;
        // 如果是通过局域网 IP (如 192.168.x.x) 访问，自动连接该 IP 的 3001 端口
        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
            return `http://${hostname}:3001`;
        }
        return 'http://localhost:3001';
    }

    // 3. 生产环境默认逻辑
    // 如果前后端是同域部署（例如都在 https://countdown.example.com），则使用当前源
    // 如果是跨域部署，请取消下方注释并手动填写后端 API 地址：
    // return 'https://your-api-server.com';

    return window.location.origin;
};

export const API_CONFIG = {
    /**
     * 后端服务器的基础地址 (用于 Socket 和 API 请求)
     * 修改此处将全局生效
     */
    BASE_URL: getBackendURL(),

    /**
     * Socket.IO 客户端配置项
     */
    SOCKET_OPTIONS: {
        // 生产环境下建议强制先使用 websocket，避免长轮询在 Nginx 下的各种兼容性 problem
        transports: ['websocket', 'polling'],
        autoConnect: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 10,
        timeout: 20000,
        withCredentials: true,
    },

    /**
     * 应用版本配置
     */
    VERSION: {
        isBeta: true, // 设置为 true 则显示内测版标记及稳定性提示
        label: 'Beta',
        description: '压力测试版'
    }
};

export default API_CONFIG;
