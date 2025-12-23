import { database } from '../database.js';
import { activeSessions } from './state.js';
import { logger } from '../utils/logger.js';

/**
 * 广播在线用户列表 (带有基于角色的敏感信息处理)
 */
export const broadcastOnlineUsers = (io) => {
    const onlineUuids = Array.from(activeSessions.keys());
    const allUsers = database.getAllUsers();
    const onlineUsers = allUsers.filter(u => onlineUuids.includes(u.uuid));

    Array.from(io.sockets.sockets.values()).forEach(socket => {
        if (socket.userData) {
            let filtered;
            const role = socket.userData.role;

            if (role === 'root') {
                filtered = onlineUsers.map(u => ({
                    username: u.username,
                    ip: u.ip,
                    email: u.email,
                    role: u.role,
                    uuid: u.uuid
                }));
            } else if (role === 'admin') {
                filtered = onlineUsers.map(u => ({
                    username: u.username,
                    ip: u.ip,
                    role: u.role
                }));
            } else {
                filtered = onlineUsers.map(u => ({
                    username: u.username,
                    role: u.role
                }));
            }
            socket.emit('online_users_list', filtered);
        }
    });
};

/**
 * 广播用户管理列表 (给管理员)
 */
export const broadcastUserList = (io) => {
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

/**
 * 获取并格式化所有角色映射
 */
export const getAllUserRoles = () => {
    const users = database.getAllUsers();
    const rolesMap = {};
    users.forEach(user => {
        if (user.uuid) {
            rolesMap[user.uuid] = {
                role: user.role,
                is_muted: !!user.is_muted,
                is_banned: !!user.is_banned,
                username: user.username
            };
        }
    });
    return rolesMap;
};

/**
 * 广播角色/权限映射给所有人
 */
export const broadcastUserRoles = (io) => {
    const rolesMap = getAllUserRoles();
    logger.info('Broadcasting permission map to all clients', 'SOCKET');
    io.emit('user_roles_list', { roles: rolesMap });
};

/**
 * 简单的系统消息发送逻辑
 */
export const sendSystemMessage = (io, text, roomId = null) => {
    const messageData = {
        id: `system-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        user: '游戏系统',
        text: text,
        color: '#FF4785',
        timezone: 'SYSTEM',
        time: new Date().toISOString(),
        user_uuid: 'system',
        role: 'admin',
        roomId: roomId
    };

    if (roomId) {
        io.to(`room_${roomId}`).emit('new_message', messageData);
    } else {
        io.emit('new_message', messageData);
    }
};
