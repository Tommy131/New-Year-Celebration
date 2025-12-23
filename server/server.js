import helmet from 'helmet';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import 'dotenv/config';

// 导入业务逻辑
import { database } from './src/database.js';
import { profanityFilter } from './src/profanity.js';
import { logger } from './src/utils/logger.js';
import { getLocalIPAddress } from './src/utils/network.js';
import { syncRateLimiters } from './src/utils/rateLimiter.js';
import { removeSession, socketUserMap } from './src/socket/state.js';
import { broadcastOnlineUsers, broadcastUserRoles } from './src/socket/broadcasters.js';

// 导入事件处理器
import authHandlers from './src/socket/handlers/auth.js';
import chatHandlers from './src/socket/handlers/chat.js';
import adminHandlers from './src/socket/handlers/admin.js';

const app = express();
app.use(helmet());
const server = createServer(app);

// 1. 初始化数据库与安全配置
syncRateLimiters(database);

const ROOT_ADMIN = {
    username: process.env.ROOT_ADMIN_USERNAME || 'admin',
    email: process.env.ROOT_ADMIN_EMAIL || 'admin@example.com',
    password: process.env.ROOT_ADMIN_PASSWORD || 'admin123'
};

if (ROOT_ADMIN.password === 'admin123') {
    console.error('\x1b[41m%s\x1b[0m', ' [SECURITY WARNING] ');
    console.error('\x1b[31m%s\x1b[0m', ' Root Admin is using the DEFAULT password ("admin123").');
    console.error('\x1b[31m%s\x1b[0m', ' Please change it immediately via ROOT_ADMIN_PASSWORD env variable!');
}

database.initRootAdmin(ROOT_ADMIN.username, ROOT_ADMIN.email, ROOT_ADMIN.password);

// 2. 加载敏感词库
database.getProfanityList().forEach(word => profanityFilter.addWord(word));

// 2.1 初始化脏字过滤设置
if (!database.getSetting('profanity_max_violations')) {
    database.setSetting('profanity_max_violations', '3');
}

// 2.2 初始化脏字过滤设置
if (!database.getSetting('profanity_mute_duration')) {
    database.setSetting('profanity_mute_duration', '30');
}

// 3. 全局中间件
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  ...getLocalIPAddress().map(ip => `http://${ip}:5173`),
  ...getLocalIPAddress().map(ip => `http://${ip}:3000`),
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('CORS: Not Allowed'));
    }
  },
  credentials: true
}));
app.use(express.json());

// 4. Socket.io 初始化
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('CORS: Not Allowed'));
      }
    },
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  maxHttpBufferSize: 5e6 // 5MB limit for safety, increased from 1MB to handle large user lists
});

// 挂载 Socket 事件
io.on('connection', (socket) => {
  const clientIP = socket.handshake.address;
  logger.info(`New connection: ${socket.id} (IP: ${clientIP})`, 'SOCKET');

  // 注意：不再在连接时发送初始敏感数据，仅广播在线人数
  try {
    broadcastOnlineUsers(io);
  } catch (err) {
    logger.error('Initial broadcast error', err);
  }

  // 挂载分类处理器
  authHandlers(io, socket);
  chatHandlers(io, socket);
  adminHandlers(io, socket);

  // 断开连接处理
  socket.on('disconnect', () => {
    const uuid = removeSession(socket.id);
    const userData = socket.userData;

    if (uuid && userData) {
      io.emit('user_offline', { userUuid: uuid, username: userData.username, timestamp: new Date().toISOString() });
      logger.info(`User disconnected: ${userData.username}`, 'SOCKET');
    }

    broadcastOnlineUsers(io);
  });
});

// 5. 启动服务器
const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  logger.success(`Server is running on port ${PORT}`, 'BOOT');
  logger.info(`Local Access: http://localhost:${PORT}`, 'BOOT');
  getLocalIPAddress().forEach(ip => logger.info(`Network Access: http://${ip}:${PORT}`, 'BOOT'));
});
