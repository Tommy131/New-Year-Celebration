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

