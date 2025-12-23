import { database } from '../database.js';
import { profanityFilter } from '../profanity.js';
import { chatRateLimiter } from '../utils/rateLimiter.js';
import { securityUtils } from '../utils/security.js';

/**
 * Chat Service
 * Handles business logic for messages and wishes
 */
export const chatService = {
    /**
     * Send a new message
     */
    sendMessage: (userUuid, { text, color, timezone }) => {
        if (chatRateLimiter.isBlocked(userUuid)) {
            throw { message: '发言频率过快，休息一下吧', code: 'RATE_LIMIT' };
        }
        chatRateLimiter.addAttempt(userUuid);

        const safeText = securityUtils.truncate(text, 500);
        const safeColor = securityUtils.sanitizeColor(color);

        const user = database.getUserByUuid(userUuid);
        if (!user) throw { message: '用户不存在', code: 'USER_NOT_FOUND' };

        // Check Ban
        if (user.is_banned) {
            throw { message: '你已被封禁', code: 'USER_BANNED' };
        }

        // Check Mute
        if (user.is_muted) {
            const now = new Date();
            if (user.mute_expires && new Date(user.mute_expires) > now) {
                const remaining = Math.ceil((new Date(user.mute_expires) - now) / 60000);
                throw {
                    message: `你已被禁言，剩余时间: ${remaining} 分钟`,
                    code: 'USER_MUTED',
                    remaining
                };
            } else {
                database.unmuteUser(user.uuid);
                return { unmuted: true, ...chatService._processMessage(user, safeText, safeColor, timezone) };
            }
        }

        return chatService._processMessage(user, safeText, safeColor, timezone);
    },

    /**
     * Send a new wish
     */
    sendWish: (userUuid, { text, color, timezone }) => {
        if (chatRateLimiter.isBlocked(userUuid)) {
            throw { message: '操作频率过快，请稍后再试', code: 'RATE_LIMIT' };
        }
        chatRateLimiter.addAttempt(userUuid);

        const safeText = securityUtils.truncate(text, 200);
        const safeColor = securityUtils.sanitizeColor(color);

        const user = database.getUserByUuid(userUuid);
        if (!user) throw { message: '用户不存在', code: 'USER_NOT_FOUND' };
        if (user.is_banned) throw { message: '你已被封禁', code: 'USER_BANNED' };

        if (database.hasUserWished(user.uuid)) {
            throw { message: '仅能许愿一次', code: 'ALREADY_WISHED' };
        }

        const cleanText = profanityFilter.filter(safeText);
        const wish = database.createWish(user.uuid, user.username, cleanText, safeColor, timezone || 'UTC');

        return {
            id: wish.id,
            user: wish.username,
            text: wish.text,
            color: wish.color,
            timezone: wish.timezone,
            time: wish.created_at,
            user_uuid: user.uuid,
            role: user.role
        };
    },

    /**
     * Internal helper to process and save message
     */
    _processMessage: (user, text, color, timezone) => {
        // 检测原始文本中的脏字
        const profanityDetails = profanityFilter.filterWithDetails(text);

        if (profanityDetails.hasProfanity) {
            // 记录违规
            profanityDetails.matches.forEach(match => {
                database.recordProfanityViolation(user.uuid, match.word, text);
            });

            // 获取设置
            const maxViolations = parseInt(database.getSetting('profanity_max_violations', '3'));
            const muteDuration = parseInt(database.getSetting('profanity_mute_duration', '30')); // 分钟

            // 检查违规次数（24小时内）
            const violationCount = database.getProfanityViolationCount(user.uuid, 24);

            if (violationCount >= maxViolations) {
                // 自动禁言
                const expires = new Date(Date.now() + muteDuration * 60000).toISOString();
                database.muteUser(user.uuid, expires, 'system', '脏话违规自动禁言');

                throw {
                    message: `检测到脏话违规${violationCount}次，已自动禁言${muteDuration}分钟`,
                    code: 'AUTO_MUTED',
                    remaining: muteDuration
                };
            }

            // 如果未达到禁言阈值，也阻止消息显示，但给用户提示
            throw {
                message: '消息包含敏感词，已被系统拦截',
                code: 'PROFANITY_DETECTED'
            };
        }

    const cleanText = text; // 已经过滤
    const msg = database.createMessage(user.uuid, user.username, cleanText, color, timezone || 'UTC');

    return {
        id: msg.id,
        user: msg.username,
        text: msg.text,
        color: msg.color,
        timezone: msg.timezone,
        time: msg.created_at,
        user_uuid: user.uuid,
        role: user.role,
        cleanText
    };
}
};
