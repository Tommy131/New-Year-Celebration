import helmet from 'helmet';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import util from 'util';

// 导入业务逻辑
import { database } from './src/database.js';
import { profanityFilter } from './src/profanity.js';
import { logger } from './src/utils/logger.js';
import { getLocalIPAddress } from './src/utils/network.js';
import { syncRateLimiters } from './src/utils/rateLimiter.js';
import { removeSession, socketUserMap } from './src/socket/state.js';
import { broadcastOnlineUsers, broadcastUserRoles } from './src/socket/broadcasters.js';

// 导入事件处理器
import authHandlers from './src/socket/handlers/authHandler.js';
import chatHandlers from './src/socket/handlers/chatHandler.js';
import adminHandlers from './src/socket/handlers/adminHandler.js';
import { setupPhotoHandlers } from './src/socket/handlers/photoHandlers.js';

const app = express();
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
}));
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

// 2.3 初始化照片记忆持续时长
if (!database.getSetting('photo_memories_duration')) {
    database.setSetting('photo_memories_duration', '10');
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

// 5. 静态文件服务 - 提供上传的照片
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import jwt from 'jsonwebtoken'; // 引入 JWT

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'new-year-secret-key-2025';

// ✅ 新增：受保护的照片获取接口
app.get('/api/secure/photos/:filename', (req, res) => {
    const { filename } = req.params;

    // 1. 身份验证
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: '未授权访问' });

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token 缺失' });

    try {
        jwt.verify(token, JWT_SECRET);
    } catch (err) {
        return res.status(403).json({ error: 'Token 无效或已过期' });
    }

    // 2. 路径安全与文件存在性检查
    const safeFilename = path.basename(filename);
    const filePath = join(__dirname, 'uploads', 'photos', safeFilename);

    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: '照片不存在' });
    }
});

// 6. 照片上传路由
import { photoUpload } from './src/utils/photoUpload.js';

app.post('/api/upload-photo', (req, res) => {
  photoUpload.single('photo')(req, res, (err) => {
    if (err) {
      // 捕获 multer 错误（包括文件过滤器抛出的错误）
      return res.status(400).json({ error: err.message });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ error: '没有上传文件' });
      }

      // 1. 计算文件哈希（SHA-256，与前端一致）
      const fileBuffer = fs.readFileSync(req.file.path);
      const hashSum = crypto.createHash('sha256');
      hashSum.update(fileBuffer);
      const md5 = hashSum.digest('hex');

      // 2. 检查数据库中是否存在相同哈希的照片
      const existingPhoto = database.getPhotoByMd5(md5);
      if (existingPhoto) {
        // 如果存在，删除新上传的文件，直接使用旧照片
        try {
          fs.unlinkSync(req.file.path);
          console.log(`[Upload] Duplicate detected, deleted: ${req.file.filename}`);
        } catch (e) {
          console.error('Error deleting duplicate file:', e);
        }

        return res.json({
          success: true,
          url: existingPhoto.url,
          filename: path.basename(existingPhoto.url),
          md5: md5,
          isDuplicate: true
        });
      }

      // 正常返回文件URL和MD5
      const fileUrl = `/uploads/photos/${req.file.filename}`;
      res.json({
        success: true,
        url: fileUrl,
        filename: req.file.filename,
        md5: md5
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: '上传失败' });
    }
  });
});

// 7. Socket.io 初始化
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

  // [DEBUG] 开发环境全量请求日志
  if (process.env.NODE_ENV !== 'production') {
    // 🚫 定义不需要打印日志的事件黑名单
    const IGNORED_LOG_EVENTS = [
        'request_online_data', // 心跳或轮询
        'get_messages',        // 初始化加载，数据量大
        'get_wishes',          // 初始化加载
        'request_user_roles'   // 频繁的权限检查
    ];

    socket.onAny((eventName, ...args) => {
      // 如果在黑名单中，直接跳过
      if (IGNORED_LOG_EVENTS.includes(eventName)) return;

      // 过滤掉二进制大文件流日志，避免刷屏
      const argsLog = args.map(arg => {
          if (arg instanceof Buffer) return '<Buffer>';
          if (arg && arg.image && arg.image.length > 100) return '{...image blob...}';
          return arg;
      });
      logger.socket(socket.id, eventName, util.inspect(argsLog, { colors: true, depth: null, compact: false }), 'IN');
    });
  }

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
  setupPhotoHandlers(io, socket);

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
