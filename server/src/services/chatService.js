import { database } from '../database.js';
import { profanityFilter } from '../profanity.js';

/**
 * Chat Service
 * Handles business logic for messages and wishes
 */
export const chatService = {
    /**
     * Send a new message
     */
    sendMessage: (userUuid, { text, color, timezone }) => {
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
                return { unmuted: true, ...chatService._processMessage(user, text, color, timezone) };
            }
        }

        return chatService._processMessage(user, text, color, timezone);
    },

    /**
     * Send a new wish
     */
    sendWish: (userUuid, { text, color, timezone }) => {
        const user = database.getUserByUuid(userUuid);
        if (!user) throw { message: '用户不存在', code: 'USER_NOT_FOUND' };
        if (user.is_banned) throw { message: '你已被封禁', code: 'USER_BANNED' };

        if (database.hasUserWished(user.uuid)) {
            throw { message: '仅能许愿一次', code: 'ALREADY_WISHED' };
        }

        const cleanText = profanityFilter.filter(text);
        const wish = database.createWish(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');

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
        const cleanText = profanityFilter.filter(text);
        const msg = database.createMessage(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');

        return {
            id: msg.id,
            user: msg.username,
            text: msg.text,
            color: msg.color,
            timezone: msg.timezone,
            time: msg.created_at,
            user_uuid: user.uuid,
            role: user.role,
            cleanText // for logging
        };
    }
};
