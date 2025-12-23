import { database } from '../../database.js';
import { profanityFilter } from '../../profanity.js';
import { broadcastUserList, broadcastUserRoles, broadcastOnlineUsers } from '../broadcasters.js';
import { activeSessions } from '../state.js';
import { logger } from '../../utils/logger.js';
import { adminService } from '../../services/adminService.js';
import { socketResponse } from '../../utils/responseHelper.js';
import { syncRateLimiters } from '../../utils/rateLimiter.js';

export default function adminHandlers(io, socket) {
    const isAdmin = () => socket.userData && (socket.userData.role === 'admin' || socket.userData.role === 'root');
    const isRoot = () => socket.userData && socket.userData.role === 'root';

    // Permission Check Wrapper
    const checkAdmin = () => {
        if (!isAdmin()) {
            socketResponse.error(socket, 'error', { message: '权限不足', code: 'PERMISSION_DENIED' });
            return false;
        }
        return true;
    };

    const checkRoot = () => {
        if (!isRoot()) {
            socketResponse.error(socket, 'error', { message: '仅顶级管理员可操作', code: 'PERMISSION_DENIED' });
            return false;
        }
        return true;
    };

    socket.on('admin_manage_profanity', ({ action, word }) => {
        if (!checkAdmin()) return;

        try {
            const newList = adminService.manageProfanity(action, word);

            // Sync to all online admins
            Array.from(io.sockets.sockets.values()).forEach(s => {
                if (s.userData && (s.userData.role === 'admin' || s.userData.role === 'root')) {
                    s.emit('admin_profanity_list', newList);
                }
            });

            logger.warn(`Profanity ${action}: ${word}`, 'ADMIN');
        } catch (error) {
            socketResponse.error(socket, 'error', { message: error.message || '操作失败' });
        }
    });

    socket.on('admin_ban_user', ({ targetUuid, reason, durationHours }) => {
        if (!checkAdmin()) return;
        const adminUser = socket.userData;

        try {
            const { targetName, expires } = adminService.banUser(targetUuid, reason, adminUser.uuid, durationHours);

            const targetSocketId = activeSessions.get(targetUuid);
            if (targetSocketId) {
                io.to(targetSocketId).emit('force_disconnect', {
                    message: '您已被封禁',
                    reason: reason,
                    banner: adminUser.username,
                    expires: expires,
                    at: new Date().toISOString()
                });
                setTimeout(() => {
                    io.sockets.sockets.get(targetSocketId)?.disconnect();
                }, 2000);
            }

            broadcastUserList(io);
            logger.warn(`User ${targetName} BANNED by ${adminUser.username}`, 'ADMIN');
            socketResponse.success(socket, 'success', { message: `已成功封禁 ${targetName}` });
        } catch (error) {
            socketResponse.error(socket, 'error', { message: error.message || '封禁失败' });
        }
    });

    socket.on('admin_unban_user', ({ targetUuid }) => {
        if (!checkAdmin()) return;

        try {
            adminService.unmuteUser(targetUuid); // Reuse unmute? No, unban.
            database.unbanUser(targetUuid);
            broadcastUserList(io);
            broadcastUserRoles(io);
            socketResponse.success(socket, 'success', { message: '已解封用户' });
        } catch (error) {
            socketResponse.error(socket, 'error', { message: error.message || '解封失败' });
        }
    });

    socket.on('admin_mute_user', ({ targetUuid, durationMins, reason }) => {
        if (!checkAdmin()) return;

        try {
            const { targetName } = adminService.muteUser(targetUuid, durationMins, socket.userData.uuid, reason);

            broadcastUserList(io);
            broadcastUserRoles(io);
            broadcastOnlineUsers(io);
            socketResponse.success(socket, 'success', { message: `用户 ${targetName} 已禁言` });
            logger.warn(`User ${targetName} MUTED by ${socket.userData.username} for ${durationMins}m`, 'ADMIN');
        } catch (error) {
            socketResponse.error(socket, 'error', { message: error.message || '禁言失败' });
        }
    });

    socket.on('admin_unmute_user', ({ targetUuid }) => {
        if (!checkAdmin()) return;

        try {
            adminService.unmuteUser(targetUuid);
            broadcastUserList(io);
            broadcastUserRoles(io);
            broadcastOnlineUsers(io);
            socketResponse.success(socket, 'success', { message: '用户已恢复言论自由' });
        } catch (error) {
            socketResponse.error(socket, 'error', { message: '操作失败' });
        }
    });

    socket.on('admin_assign_role', ({ targetUuid, role }) => {
        if (!checkRoot()) return;
        const adminUser = socket.userData;

        try {
            const { targetName, oldRole } = adminService.assignRole(targetUuid, role, adminUser.uuid);

            const targetSocketId = activeSessions.get(targetUuid);
            if (targetSocketId) {
                io.to(targetSocketId).emit('role_updated', { role, userUuid: targetUuid });
                const targetSocket = io.sockets.sockets.get(targetSocketId);
                if (targetSocket?.userData) targetSocket.userData.role = role;
            }

            io.emit('user_role_changed', {
                userUuid: targetUuid,
                username: targetName,
                oldRole,
                newRole: role,
                changedBy: adminUser.uuid,
                changedByUsername: adminUser.username,
                timestamp: new Date().toISOString()
            });

            broadcastUserList(io);
            broadcastUserRoles(io);
            broadcastOnlineUsers(io);
            socketResponse.success(socket, 'success', { message: `成功将 ${targetName} 设置为 ${role}` });
            logger.warn(`Role change: ${targetName} ${oldRole} -> ${role}`, 'ADMIN');
        } catch (error) {
            logger.error('Failed to change role', error, 'ADMIN');
            socketResponse.error(socket, 'error', { message: error.message || '权限变更失败' });
        }
    });

    socket.on('admin_update_setting', ({ key, value }) => {
        if (!checkAdmin()) return;

        try {
            adminService.updateSetting(key, value, socket.userData.uuid);
            socketResponse.success(socket, 'success', { message: `设置 ${key} 已更新` });
            logger.warn(`Setting updated: ${key} = ${value} by ${socket.userData.username}`, 'ADMIN');
        } catch (error) {
            socketResponse.error(socket, 'error', { message: error.message || '更新设置失败' });
        }
    });

    // 获取服务器安全设置
    socket.on('get_server_settings', (callback) => {
        if (!socket.userData || !['root', 'admin'].includes(socket.userData.role)) {
            socket.emit('error', { message: '权限不足' });
            return;
        }

        const settings = {
            profanityMaxViolations: database.getSetting('profanity_max_violations', '3'),
            profanityMuteDuration: database.getSetting('profanity_mute_duration', '30'),
            maxBannedAccountsPerIp: database.getSetting('max_banned_accounts_per_ip', '3'),
            loginMaxAttempts: database.getSetting('login_max_attempts', '5'),
            chatMaxAttempts: database.getSetting('chat_max_attempts', '10'),
            photoMemoriesDuration: database.getSetting('photo_memories_duration', '10')
        };

        if (callback) callback(settings);
    });

    // 兼容旧版事件名
    socket.on('get_profanity_settings', (callback) => {
        if (!socket.userData || !['root', 'admin'].includes(socket.userData.role)) return;
        const settings = {
            maxViolations: database.getSetting('profanity_max_violations', '3'),
            muteDuration: database.getSetting('profanity_mute_duration', '30')
        };
        if (callback) callback(settings);
    });

    // 更新服务器安全设置（仅ROOT）
    socket.on('update_server_settings', ({ profanityMaxViolations, profanityMuteDuration, maxBannedAccountsPerIp, loginMaxAttempts, chatMaxAttempts, photoMemoriesDuration }) => {
        if (!socket.userData || socket.userData.role !== 'root') {
            socket.emit('error', { message: '权限不足：仅顶级管理员可修改此设置' });
            return;
        }

        if (profanityMaxViolations !== undefined) database.setSetting('profanity_max_violations', profanityMaxViolations.toString());
        if (profanityMuteDuration !== undefined) database.setSetting('profanity_mute_duration', profanityMuteDuration.toString());
        if (maxBannedAccountsPerIp !== undefined) database.setSetting('max_banned_accounts_per_ip', maxBannedAccountsPerIp.toString());
        if (loginMaxAttempts !== undefined) database.setSetting('login_max_attempts', loginMaxAttempts.toString());
        if (chatMaxAttempts !== undefined) database.setSetting('chat_max_attempts', chatMaxAttempts.toString());
        if (photoMemoriesDuration !== undefined) database.setSetting('photo_memories_duration', photoMemoriesDuration.toString());

        // 立即同步频率限制器
        syncRateLimiters(database);

        socket.emit('success', { message: '服务器安全设置已更新' });

        // 广播给所有管理员
        io.emit('settings_updated', {
            profanityMaxViolations,
            profanityMuteDuration,
            maxBannedAccountsPerIp,
            loginMaxAttempts,
            chatMaxAttempts,
            photoMemoriesDuration
        });
    });

    // 兼容旧版更新事件
    socket.on('update_profanity_settings', ({ maxViolations, muteDuration }) => {
        if (!socket.userData || socket.userData.role !== 'root') return;
        database.setSetting('profanity_max_violations', maxViolations.toString());
        database.setSetting('profanity_mute_duration', muteDuration.toString());
        socket.emit('success', { message: '设置已更新' });
    });
}
