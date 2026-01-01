import { io } from 'socket.io-client';
import { logger } from '../utils/logger';
import { API_CONFIG } from '../api.config';

// 统一使用的后端地址
export const SOCKET_URL = API_CONFIG.BASE_URL;

logger.log('🔌 初始化连接到服务器:', SOCKET_URL);

// 使用统一配置创建 Socket.IO 客户端
export const socket = io(SOCKET_URL, {
  ...API_CONFIG.SOCKET_OPTIONS,
  // 保持一些必要的内部状态覆盖
  forceNew: false
});

// 连接事件监听
socket.on('connect', () => {
  logger.log('✅ WebSocket 已连接');
  logger.log('   ID:', socket.id);
  logger.log('   传输方式:', socket.io.engine.transport.name);
  logger.log('   服务器:', SOCKET_URL);
});

socket.on('disconnect', (reason) => {
  logger.log('❌ WebSocket 已断开');
  logger.log('   原因:', reason);

  if (reason === 'io server disconnect') {
    logger.log('🔄 尝试手动重连...');
    socket.connect();
  }
});

socket.on('connect_error', (error) => {
  logger.error('❌ WebSocket 连接错误:', error.message);
  logger.log('   目标服务器:', SOCKET_URL);
  logger.log('   当前传输方式:', socket.io.engine?.transport?.name || '未知');
});

socket.on('reconnect', (attemptNumber) => {
  logger.log(`✅ WebSocket 重连成功 (第 ${attemptNumber} 次尝试)`);
  logger.log('   传输方式:', socket.io.engine.transport.name);
});

socket.on('reconnect_attempt', (attemptNumber) => {
  logger.log(`🔄 尝试重连... (第 ${attemptNumber} 次)`);
});

socket.on('reconnect_error', (error) => {
  logger.error('❌ 重连错误:', error.message);
});

socket.on('reconnect_failed', () => {
  logger.error('❌ WebSocket 重连失败，已达到最大尝试次数');
});

socket.io.engine.on('upgrade', (transport) => {
  logger.log('🚀 传输方式升级到:', transport.name);
});

export const getConnectionStatus = () => ({
  connected: socket.connected,
  id: socket.id,
  transport: socket.io.engine?.transport?.name || '未知',
  url: SOCKET_URL
});

export const manualConnect = () => {
  if (!socket.connected) {
    logger.log('🔌 手动连接...');
    socket.connect();
  }
};

export const manualDisconnect = () => {
  if (socket.connected) {
    logger.log('🔌 手动断开...');
    socket.disconnect();
  }
};


// 页面可见性处理 (Page Visibility Handling) - 解决移动端切后台断连问题
let lastVisibleTime = Date.now();

const handleVisibilityChange = () => {
    if (document.hidden) {
        // 进入后台，记录时间
        lastVisibleTime = Date.now();
        logger.log('⏸️ 应用进入后台');
    } else {
        // 回到前台
        const now = Date.now();
        const backgroundDuration = now - lastVisibleTime;
        logger.log(`▶️ 应用回到前台 (后台停留 ${(backgroundDuration / 1000).toFixed(1)}s)`);

        // 如果后台停留超过 10 秒，或者连接已断开
        if (!socket.connected || backgroundDuration > 10000) {
            logger.log('🔄 检测到后台停留较久或连接断开，执行主动重连...');

            // 如果看起来还连接着，先断开以确保清除僵死连接
            if (socket.connected) {
                socket.disconnect();
            }

            // 稍作延迟确保断开完成，然后重连
            setTimeout(() => {
                socket.connect();
            }, 100);
        } else {
            logger.log('✅ 连接状态良好，无需重连');
        }
    }
};

// 监听可见性变化
if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
}

// 额外的定期心跳检查 (Keep-alive watchdog)
// 防止某些情况下可见性API未触发但连接已僵死
// 降低检查频率，从5秒改为10秒，减少不必要的重连尝试
setInterval(() => {
    if (!document.hidden && !socket.connected) {
        logger.log('❤️ Watchdog: 发现连接断开，尝试重连...');
        socket.connect();
    }
}, 10000); // 每10秒检查一次
