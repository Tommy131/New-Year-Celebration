import { database } from '../database.js';
import { profanityFilter } from '../profanity.js';
import { logger } from '../utils/logger.js';

/**
 * Admin Service
 * Handles administrative business logic
 */
export const adminService = {
    /**
     * Mute a user
     */
    muteUser: (targetUuid, durationMins, mutedByUuid, reason = null) => {
        const target = database.getUserByUuid(targetUuid);
        if (!target) throw { message: '用户不存在', code: 'USER_NOT_FOUND' };
        if (target.role === 'root') throw { message: '无法禁言顶级管理员', code: 'PERMISSION_DENIED' };

        const expires = new Date(Date.now() + durationMins * 60000).toISOString();
        database.muteUser(targetUuid, expires, mutedByUuid, reason);

        return { targetName: target.username };
    },

    /**
     * Unmute a user
     */
    unmuteUser: (targetUuid) => {
        database.unmuteUser(targetUuid);
    },

    /**
     * Ban a user
     */
    banUser: (targetUuid, reason, bannerUuid, durationHours) => {
        const target = database.getUserByUuid(targetUuid);
        if (!target) throw { message: '用户不存在', code: 'USER_NOT_FOUND' };

        const banner = database.getUserByUuid(bannerUuid);
        if (target.uuid === bannerUuid) throw { message: '不能封禁你自己', code: 'SELF_BAN' };
        if (target.role === 'root') throw { message: '无法封禁顶级管理员', code: 'PERMISSION_DENIED' };
        if (target.role === 'admin' && banner.role !== 'root') throw { message: '普通管理无法封禁其他管理', code: 'PERMISSION_DENIED' };

        const expires = durationHours ? new Date(Date.now() + durationHours * 3600000).toISOString() : null;
        database.banUser(targetUuid, reason, bannerUuid, expires);

        // Detailed audit log
        const logMsg = `User "${target.username}" BANNED by Admin "${banner.username}". Reason: ${reason || 'N/A'}. Expiry: ${expires || 'Permanent'}`;
        logger.warn(logMsg, 'ADMIN_ACTION');

        return { targetName: target.username, expires };
    },

    /**
     * Set user role
     */
    assignRole: (targetUuid, role, adminUuid) => {
        const admin = database.getUserByUuid(adminUuid);
        if (admin.role !== 'root') throw { message: '权限不足', code: 'PERMISSION_DENIED' };

        if (targetUuid === adminUuid) throw { message: '不能修改自己的角色', code: 'SELF_ROLE_CHANGE' };

        const targetUser = database.getUserByUuid(targetUuid);
        if (!targetUser) throw { message: '用户不存在', code: 'USER_NOT_FOUND' };

        const oldRole = targetUser.role;
        database.updateUserRole(targetUuid, role);

        return { targetName: targetUser.username, oldRole };
    },

    /**
     * Manage profanity list
     */
    manageProfanity: (action, word) => {
        if (action === 'add') {
            database.addProfanity(word);
            profanityFilter.addWord(word);
        } else {
            database.removeProfanity(word);
            profanityFilter.removeWord(word);
        }
        return database.getProfanityList();
    },

    /**
     * Update global settings
     */
    updateSetting: (key, value, adminUuid) => {
        const admin = database.getUserByUuid(adminUuid);
        if (admin.role !== 'root' && admin.role !== 'admin') {
            throw { message: '权限不足', code: 'PERMISSION_DENIED' };
        }

        database.setSetting(key, value);
        return { key, value };
    }
};
