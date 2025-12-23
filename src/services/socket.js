import { io } from 'socket.io-client';

// 自动检测服务器地址
const getSocketURL = () => {
  // 优先使用环境变量
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }

  // 开发环境自动检测
  if (import.meta.env.DEV) {
    // 如果前端运行在局域网 IP 上，尝试使用相同的 IP
    const currentHost = window.location.hostname;
    if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
      return `http://${currentHost}:3001`;
    }
    return 'http://localhost:3001';
  }

  // 生产环境使用相对路径
  return window.location.origin;
};

export const SOCKET_URL = getSocketURL();

console.log('🔌 连接到服务器:', SOCKET_URL);

// 创建 Socket.IO 客户端
export const socket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
  timeout: 20000,
  withCredentials: true,
  forceNew: false
});

// 连接事件监听
socket.on('connect', () => {
  console.log('✅ WebSocket 已连接');
  console.log('   ID:', socket.id);
  console.log('   传输方式:', socket.io.engine.transport.name);
  console.log('   服务器:', SOCKET_URL);
});

socket.on('disconnect', (reason) => {
  console.log('❌ WebSocket 已断开');
  console.log('   原因:', reason);

  if (reason === 'io server disconnect') {
    console.log('🔄 尝试手动重连...');
    socket.connect();
  }
});

socket.on('connect_error', (error) => {
  console.error('❌ WebSocket 连接错误:', error.message);
  console.log('   目标服务器:', SOCKET_URL);
  console.log('   当前传输方式:', socket.io.engine?.transport?.name || '未知');
});

socket.on('reconnect', (attemptNumber) => {
  console.log(`✅ WebSocket 重连成功 (第 ${attemptNumber} 次尝试)`);
  console.log('   传输方式:', socket.io.engine.transport.name);
});

socket.on('reconnect_attempt', (attemptNumber) => {
  console.log(`🔄 尝试重连... (第 ${attemptNumber} 次)`);
});

socket.on('reconnect_error', (error) => {
  console.error('❌ 重连错误:', error.message);
});

socket.on('reconnect_failed', () => {
  console.error('❌ WebSocket 重连失败，已达到最大尝试次数');
});

socket.io.engine.on('upgrade', (transport) => {
  console.log('🚀 传输方式升级到:', transport.name);
});

export const getConnectionStatus = () => ({
  connected: socket.connected,
  id: socket.id,
  transport: socket.io.engine?.transport?.name || '未知',
  url: SOCKET_URL
});

export const manualConnect = () => {
  if (!socket.connected) {
    console.log('🔌 手动连接...');
    socket.connect();
  }
};

export const manualDisconnect = () => {
  if (socket.connected) {
    console.log('🔌 手动断开...');
    socket.disconnect();
  }
};
