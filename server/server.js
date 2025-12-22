import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { networkInterfaces } from 'os';
import 'dotenv/config';
import { database } from './src/database.js';
import { profanityFilter } from './src/profanity.js';

const app = express();
const server = createServer(app);

// 获取本机 IP 地址
function getLocalIPAddress() {
  const nets = networkInterfaces();
  const results = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      const familyV4Value = typeof net.family === 'string' ? 'IPv4' : 4;
      if (net.family === familyV4Value && !net.internal) {
        results.push(net.address);
      }
    }
  }
  return results;
}

// Initialize Root Admin
const ROOT_ADMIN_USERNAME = process.env.ROOT_ADMIN_USERNAME || 'admin';
const ROOT_ADMIN_EMAIL = process.env.ROOT_ADMIN_EMAIL || 'admin@example.com';
const ROOT_ADMIN_PASSWORD = process.env.ROOT_ADMIN_PASSWORD || 'admin123';

database.initRootAdmin(ROOT_ADMIN_USERNAME, ROOT_ADMIN_EMAIL, ROOT_ADMIN_PASSWORD);

// Load dynamic profanity words
database.getProfanityList().forEach(word => profanityFilter.addWord(word));

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  ...getLocalIPAddress().map(ip => `http://${ip}:5173`),
  ...getLocalIPAddress().map(ip => `http://${ip}:3000`),
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('不允许的来源'));
    }
  },
  credentials: true
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        return callback(null, true); // More permissive for local dev
    },
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

const activeSessions = new Map();
const socketUserMap = new Map();

const broadcastUserList = () => {
    const list = database.getAllUsers();
    // Only send IP if recipient is root
    Array.from(io.sockets.sockets.values()).forEach(socket => {
        if (socket.userData && (socket.userData.role === 'admin' || socket.userData.role === 'root')) {
            const filteredList = list.map(u => {
                const { ip, ...rest } = u;
                return socket.userData.role === 'root' ? u : rest;
            });
            socket.emit('admin_user_list', filteredList);
        }
    });
};

io.on('connection', (socket) => {
  const clientIP = socket.handshake.address;

  const onlineCount = io.engine.clientsCount;
  io.emit('online_count', onlineCount);

  // Initial load
  try {
    const recentMessages = database.getRecentMessages();
    const recentWishes = database.getRecentWishes();
    socket.emit('initial_messages', recentMessages.map(m => ({ ...m, user: m.username, time: m.created_at })));
    socket.emit('initial_wishes', recentWishes.map(w => ({ ...w, user: w.username, time: w.created_at })));
  } catch (err) {
    console.error('Initial data load error:', err);
  }

  // Handle Login or Auto-login
  socket.on('login', ({ identifier, password }) => {
    if (!identifier || !password) return socket.emit('login_error', { message: '请输入信息' });

    try {
        const user = database.verifyUser(identifier, password);
        if (!user) return socket.emit('login_error', { message: '账号或密码错误' });

        if (user.is_banned) {
            const now = new Date();
            if (user.ban_expires && new Date(user.ban_expires) < now) {
                database.unbanUser(user.uuid);
            } else {
                return socket.emit('login_error', { message: `账号封禁中: ${user.ban_reason || '未注明'}` });
            }
        }

        database.updateUserLogin(user.uuid, clientIP);

        if (activeSessions.has(user.uuid)) {
            const oldId = activeSessions.get(user.uuid);
            if (oldId !== socket.id) io.to(oldId).emit('force_disconnect', { message: '已在别处登录' });
        }

        activeSessions.set(user.uuid, socket.id);
        socketUserMap.set(socket.id, user.uuid);
        socket.userData = user;

        socket.emit('login_success', {
            uuid: user.uuid,
            username: user.username,
            email: user.email,
            role: user.role
        });

        if (user.role === 'admin' || user.role === 'root') {
            socket.emit('admin_profanity_list', database.getProfanityList());
            broadcastUserList();
        }
    } catch (e) {
        socket.emit('login_error', { message: '登录异常' });
    }
  });

  // Handle Registration
  socket.on('register', ({ username, email, password }) => {
      if (!username || !email || !password) return socket.emit('login_error', { message: '请完整填写注册信息' });

      if (profanityFilter.containsProfanity(username)) return socket.emit('login_error', { message: '昵称包含不当词汇' });

      try {
          if (database.findUserByUsername(username)) return socket.emit('login_error', { message: '该昵称已被使用' });
          if (database.findUserByEmail(email)) return socket.emit('login_error', { message: '该邮箱已被注册' });

          const user = database.createUser(username, email, password, clientIP);
          activeSessions.set(user.uuid, socket.id);
          socketUserMap.set(socket.id, user.uuid);
          socket.userData = user;

          socket.emit('login_success', {
              uuid: user.uuid,
              username: user.username,
              email: user.email,
              role: user.role
          });
          broadcastUserList();
      } catch (e) {
          socket.emit('login_error', { message: '注册失败，请稍后再试' });
      }
  });

  socket.on('send_message', (payload) => {
    if (!socket.userData) return;
    const { text, color, timezone } = payload;
    const user = database.getUserByUuid(socket.userData.uuid);
    if (user.is_banned) {
        socket.emit('force_disconnect', { message: '你已被封禁' });
        return socket.disconnect();
    }

    const cleanText = profanityFilter.filter(text);
    try {
      const msg = database.createMessage(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');
      io.emit('new_message', {
        id: msg.id,
        user: msg.username,
        text: msg.text,
        color: msg.color,
        timezone: msg.timezone,
        time: msg.created_at,
        user_uuid: user.uuid,
        role: user.role
      });
    } catch (err) {}
  });

  socket.on('send_wish', (payload) => {
    if (!socket.userData) return;
    const { text, color, timezone } = payload;
    const user = database.getUserByUuid(socket.userData.uuid);
    if (user.is_banned) return socket.disconnect();

    try {
      if (!database.hasUserWished(user.uuid)) {
        const cleanText = profanityFilter.filter(text);
        const wish = database.createWish(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');
        io.emit('new_wish', {
          id: wish.id,
          user: wish.username,
          text: wish.text,
          color: wish.color,
          timezone: wish.timezone,
          time: wish.created_at,
          user_uuid: user.uuid,
          role: user.role
        });
      } else {
        socket.emit('wish_error', { message: '仅能许愿一次' });
      }
    } catch (err) {}
  });

  socket.on('admin_manage_profanity', ({ action, word }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;
    if (action === 'add') {
        database.addProfanity(word);
        profanityFilter.addWord(word);
    } else {
        database.removeProfanity(word);
        profanityFilter.removeWord(word);
    }
    const newList = database.getProfanityList();
    Array.from(io.sockets.sockets.values()).forEach(s => {
        if (s.userData && (s.userData.role === 'admin' || s.userData.role === 'root')) s.emit('admin_profanity_list', newList);
    });
  });

  socket.on('admin_ban_user', ({ targetUuid, reason, durationHours }) => {
    const user = socket.userData;
    if (!user || (user.role !== 'admin' && user.role !== 'root')) return;

    if (user.uuid === targetUuid) return socket.emit('error', { message: '不能封禁你自己' });

    const target = database.getUserByUuid(targetUuid);
    if (!target) return;
    if (target.role === 'root') return socket.emit('error', { message: '无法封禁顶级管理员' });
    if (target.role === 'admin' && user.role !== 'root') return socket.emit('error', { message: '普通管理无法封禁其他管理' });

    const expires = durationHours ? new Date(Date.now() + durationHours * 3600000).toISOString() : null;
    database.banUser(targetUuid, reason, user.uuid, expires);

    const targetSocketId = activeSessions.get(targetUuid);
    if (targetSocketId) {
        io.to(targetSocketId).emit('force_disconnect', { message: `封禁原因: ${reason}` });
        io.sockets.sockets.get(targetSocketId)?.disconnect();
    }
    broadcastUserList();
  });

  socket.on('admin_unban_user', ({ targetUuid }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;
    database.unbanUser(targetUuid);
    broadcastUserList();
  });

  socket.on('admin_assign_role', ({ targetUuid, role }) => {
    if (!socket.userData || socket.userData.role !== 'root') return;
    if (targetUuid === socket.userData.uuid) return socket.emit('error', { message: '不能修改自己的角色' });

    database.updateUserRole(targetUuid, role);
    const targetSocketId = activeSessions.get(targetUuid);
    if (targetSocketId) {
        io.to(targetSocketId).emit('role_updated', { role });
        const s = io.sockets.sockets.get(targetSocketId);
        if (s?.userData) s.userData.role = role;
    }
    broadcastUserList();
  });

  socket.on('disconnect', () => {
    const uuid = socketUserMap.get(socket.id);
    if (uuid && activeSessions.get(uuid) === socket.id) activeSessions.delete(uuid);
    socketUserMap.delete(socket.id);
    io.emit('online_count', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
