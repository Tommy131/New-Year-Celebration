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
        return callback(null, true);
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

// 🆕 获取所有用户的权限映射
const getAllUserRoles = () => {
    const users = database.getAllUsers();
    const rolesMap = {};
    users.forEach(user => {
        if (user.uuid && user.role) {
            rolesMap[user.uuid] = user.role;
        }
    });
    return rolesMap;
};

// 🆕 广播权限映射给所有在线用户
const broadcastUserRoles = () => {
    const rolesMap = getAllUserRoles();
    console.log('📋 广播权限映射给所有用户:', rolesMap);
    io.emit('user_roles_list', { roles: rolesMap });
};

io.on('connection', (socket) => {
  const clientIP = socket.handshake.address;

  const onlineCount = io.engine.clientsCount;
  io.emit('online_count', onlineCount);

  console.log(`🔌 新连接: ${socket.id} from ${clientIP}`);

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
                const fullUser = database.getUserWithBanInfo(user.uuid);
                return socket.emit('login_error', {
                    message: '您已被封禁',
                    reason: fullUser.ban_reason || '未注明',
                    banner: fullUser.banned_by_name || '系统',
                    expires: fullUser.ban_expires,
                    is_ban_error: true
                });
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

        // 🆕 登录成功后立即发送完整的权限映射
        socket.emit('user_roles_list', { roles: getAllUserRoles() });

        if (user.role === 'admin' || user.role === 'root') {
            socket.emit('admin_profanity_list', database.getProfanityList());
            broadcastUserList();
        }

        // 🆕 广播用户上线事件（包含权限信息）
        io.emit('user_online', {
            userUuid: user.uuid,
            username: user.username,
            role: user.role,
            timestamp: new Date().toISOString()
        });

        console.log(`✅ 用户登录: ${user.username} (${user.role})`);
    } catch (e) {
        console.error('登录异常:', e);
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

          // 🆕 注册成功后发送权限映射
          socket.emit('user_roles_list', { roles: getAllUserRoles() });

          broadcastUserList();

          // 🆕 广播新用户上线
          io.emit('user_online', {
              userUuid: user.uuid,
              username: user.username,
              role: user.role,
              timestamp: new Date().toISOString()
          });

          console.log(`✅ 新用户注册: ${user.username}`);
      } catch (e) {
          console.error('注册失败:', e);
          socket.emit('login_error', { message: '注册失败，请稍后再试' });
      }
  });

  // 🆕 客户端请求权限列表
  socket.on('request_user_roles', () => {
      const rolesMap = getAllUserRoles();
      socket.emit('user_roles_list', { roles: rolesMap });
      console.log(`📋 发送权限列表给: ${socket.userData?.username || socket.id}`);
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
    } catch (err) {
      console.error('发送消息失败:', err);
    }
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
    } catch (err) {
      console.error('发送愿望失败:', err);
    }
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
        io.to(targetSocketId).emit('force_disconnect', {
            message: '您已被封禁',
            reason: reason,
            banner: user.username,
            expires: expires,
            at: new Date().toISOString()
        });

        // Delay disconnect to ensure client receives the message and can show the modal
        setTimeout(() => {
            io.sockets.sockets.get(targetSocketId)?.disconnect();
        }, 2000);
    }
    broadcastUserList();
  });

  socket.on('admin_unban_user', ({ targetUuid }) => {
    if (!socket.userData || (socket.userData.role !== 'admin' && socket.userData.role !== 'root')) return;
    database.unbanUser(targetUuid);
    broadcastUserList();
  });

  socket.on('admin_assign_role', ({ targetUuid, role }) => {
    const user = socket.userData;
    if (!user || user.role !== 'root') {
        return socket.emit('error', { message: '权限不足' });
    }

    if (targetUuid === user.uuid) {
        return socket.emit('error', { message: '不能修改自己的角色' });
    }

    try {
        // 获取目标用户信息
        const targetUser = database.getUserByUuid(targetUuid);
        if (!targetUser) {
            return socket.emit('error', { message: '用户不存在' });
        }

        const oldRole = targetUser.role;

        // 更新数据库中的角色
        database.updateUserRole(targetUuid, role);

        console.log(`🔄 权限变更: ${targetUser.username} (${targetUuid}) ${oldRole} -> ${role}`);

        // 1️⃣ 通知被修改权限的用户本人
        const targetSocketId = activeSessions.get(targetUuid);
        if (targetSocketId) {
            io.to(targetSocketId).emit('role_updated', {
                role,
                userUuid: targetUuid
            });

            // 更新该 socket 的 userData
            const targetSocket = io.sockets.sockets.get(targetSocketId);
            if (targetSocket?.userData) {
                targetSocket.userData.role = role;
            }

            console.log(`📤 已通知目标用户: ${targetUser.username}`);
        }

        // 2️⃣ 🔥 广播给所有在线用户（关键！）
        io.emit('user_role_changed', {
            userUuid: targetUuid,
            username: targetUser.username,
            oldRole: oldRole,
            newRole: role,
            changedBy: user.uuid,
            changedByUsername: user.username,
            timestamp: new Date().toISOString()
        });

        console.log(`🌐 已广播权限变更给所有 ${io.engine.clientsCount} 个客户端`);

        // 3️⃣ 刷新管理面板的用户列表
        broadcastUserList();

        // 4️⃣ 广播更新后的权限映射
        broadcastUserRoles();

        // 5️⃣ 确认操作成功
        socket.emit('success', {
            message: `成功将 ${targetUser.username} 设置为 ${role}`
        });

    } catch (error) {
        console.error('❌ 权限变更失败:', error);
        socket.emit('error', { message: '权限变更失败' });
    }
  });

  socket.on('disconnect', () => {
    const uuid = socketUserMap.get(socket.id);
    const userData = socket.userData;

    if (uuid && activeSessions.get(uuid) === socket.id) {
        activeSessions.delete(uuid);

        // 🆕 广播用户下线事件
        if (userData) {
            io.emit('user_offline', {
                userUuid: uuid,
                username: userData.username,
                timestamp: new Date().toISOString()
            });
            console.log(`👋 用户下线: ${userData.username}`);
        }
    }

    socketUserMap.delete(socket.id);
    io.emit('online_count', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Local IP addresses:`);
  getLocalIPAddress().forEach(ip => {
    console.log(`   - http://${ip}:${PORT}`);
  });
});
