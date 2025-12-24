import { database } from '../../database.js';
import { activeSessions, registerSession, removeSession } from '../state.js';
import { broadcastOnlineUsers, broadcastUserList, getAllUserRoles } from '../broadcasters.js';
import { logger } from '../../utils/logger.js';
import { profanityFilter } from '../../profanity.js';
import { authService } from '../../services/authService.js';
import { socketResponse } from '../../utils/responseHelper.js';
import { getClientIP } from '../../utils/network.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'new-year-secret-key-2025';

/**
 * Helper to handle post-authentication logic (session registration and broadcasts)
 */
function handleAuthSuccess(io, socket, user) {
    // 1. Manage Active Sessions (Kick old session if exists)
    if (activeSessions.has(user.uuid)) {
        const oldId = activeSessions.get(user.uuid);
        if (oldId !== socket.id) {
            io.to(oldId).emit('force_disconnect', { message: '已在别处登录' });
        }
    }

    // 2. Register new session
    registerSession(user.uuid, socket.id);
    socket.userData = user;

    // 3. Emit success
    socket.emit('login_success', {
        uuid: user.uuid,
        username: user.username,
        email: user.email,
        role: user.role,
        token: user.token // JWT token
    });

    // 4. Initial broadcasts for the user
    socket.emit('user_roles_list', { roles: getAllUserRoles() });

    if (user.role === 'admin' || user.role === 'root') {
        socket.emit('admin_profanity_list', database.getProfanityList());
        broadcastUserList(io);
    }

    // 5. Global broadcasts
    broadcastOnlineUsers(io);
    io.emit('user_online', {
        userUuid: user.uuid,
        username: user.username,
        role: user.role,
        timestamp: new Date().toISOString()
    });
}

export default function authHandlers(io, socket) {
    const clientIP = getClientIP(socket);

    // --- Login Handler ---
    socket.on('login', ({ identifier, password }) => {
        if (!identifier || !password) {
            return socketResponse.error(socket, 'login_error', { message: '请输入账号和密码' });
        }

        try {
            const user = authService.login(identifier, password, clientIP);
            handleAuthSuccess(io, socket, user);
            logger.success(`User logged in: ${user.username} (${user.role})`, 'AUTH');
        } catch (error) {
            if (error.code === 'USER_BANNED') {
                return socket.emit('login_error', {
                    message: error.message,
                    ...error.details,
                    is_ban_error: true
                });
            }

            logger.error(`Login failed for ${identifier}`, error, 'AUTH');
            socketResponse.error(socket, 'login_error', {
                message: error.message || '登录异常',
                code: error.code
            });
        }
    });

    // --- Token Login Handler ---
    socket.on('login_with_token', ({ token }) => {
        if (!token) return;

        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            const user = database.getUserByUuid(decoded.uuid);

            if (!user) throw new Error('User not found');
            if (user.is_banned) throw new Error('User is banned');

            // Re-use current token if it's still valid, or we could generate a new one
            handleAuthSuccess(io, socket, { ...user, token });
            logger.info(`User logged in via token: ${user.username}`, 'AUTH');
        } catch (error) {
            logger.warn(`Token login failed: ${error.message}`, 'AUTH');
            socket.emit('token_expired');
        }
    });

    // --- Register Handler ---
    socket.on('register', ({ username, email, password }) => {
        if (profanityFilter.containsProfanity(username)) {
            return socketResponse.error(socket, 'login_error', { message: '昵称包含不当词汇' });
        }

        try {
            const user = authService.register(username, email, password, clientIP);
            // After register, we might need a token too if handleAuthSuccess expects it
            const token = jwt.sign(
                { uuid: user.uuid, username: user.username, role: user.role },
                JWT_SECRET,
                { expiresIn: '7d' }
            );
            handleAuthSuccess(io, socket, { ...user, token });
            logger.success(`New user registered: ${user.username}`, 'AUTH');
        } catch (error) {
            logger.error(`Registration failed: ${username}`, error, 'AUTH');
            socketResponse.error(socket, 'login_error', {
                message: error.message || '注册失败',
                code: error.code
            });
        }
    });

    // --- Utility Handlers ---
    socket.on('request_user_roles', () => {
        socket.emit('user_roles_list', { roles: getAllUserRoles() });
    });

    socket.on('logout', () => {
        if (socket.userData) {
            const { username, uuid } = socket.userData;
            removeSession(socket.id);
            delete socket.userData;
            logger.info(`User logged out: ${username} (${uuid})`, 'AUTH');
            broadcastOnlineUsers(io);
        }
    });

    socket.on('request_online_data', () => {
        broadcastOnlineUsers(io, socket);
    });
}
