import { database } from '../database.js';
import { logger } from '../utils/logger.js';
import { getClientIP } from '../utils/network.js';

/**
 * 广播在线用户列表 (区分已登录用户和匿名连接)
 */
export const broadcastOnlineUsers = (io, targetSocket = null) => {
    const allSockets = Array.from(io.sockets.sockets.values());

    // 1. 分类: 已登录用户 和 匿名连接 (Guest)
    const loggedInUsers = [];
    const guests = [];

    allSockets.forEach(s => {
        const currentIP = getClientIP(s);
        if (s.userData) {
            loggedInUsers.push({
                uuid: s.userData.uuid,
                username: s.userData.username,
                role: s.userData.role,
                ip: currentIP,
                email: s.userData.email
            });
        } else {
            guests.push({
                id: s.id,
                ip: currentIP
            });
        }
    });

    // 2. 确定发送范围
    const recipients = targetSocket ? [targetSocket] : allSockets;

    // 3. 根据接收者角色进行脱敏广播
    recipients.forEach(socket => {
        const role = socket.userData?.role || 'guest';

        let filteredLoggedIn;
        let filteredGuests;

        // 处理已登录用户数据
        if (role === 'root') {
            filteredLoggedIn = loggedInUsers;
        } else if (role === 'admin') {
            filteredLoggedIn = loggedInUsers.map(({ uuid, username, role, ip }) => ({ uuid, username, role, ip }));
        } else {
            filteredLoggedIn = loggedInUsers.map(({ username, role }) => ({ username, role }));
        }

        // 处理匿名连接数据 (只有管理员可见详细 IP)
        if (role === 'root' || role === 'admin') {
            filteredGuests = guests.map(g => ({ ip: g.ip }));
        } else {
            filteredGuests = { count: guests.length };
        }

        // 发送增强的数据集
        socket.emit('online_data_v2', {
            users: filteredLoggedIn,
            guests: filteredGuests,
            totalOnline: allSockets.length
        });

        // 兼容旧版前端监听
        socket.emit('online_users_list', filteredLoggedIn);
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
