import { database } from '../database.js';
import { loginRateLimiter, registerRateLimiter } from '../utils/rateLimiter.js';
import { logger } from '../utils/logger.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'new-year-secret-key-2025';

/**
 * Authentication Service
 * Handles business logic for user authentication
 */
export const authService = {
    /**
     * Validates and logs in a user
     */
    login: (identifier, password, ip) => {
        // 1. Check Rate Limiter
        if (loginRateLimiter.isBlocked(ip)) {
            const minutes = loginRateLimiter.getRemainingTime(ip);
            logger.warn(`Login blocked (Rate Limit - IP): ${ip} attempting ${identifier}`, 'SECURITY');
            throw { message: `尝试次数过多，请${minutes}分钟后再试`, code: 'RATE_LIMIT' };
        }

        if (loginRateLimiter.isBlocked(identifier)) {
            const minutes = loginRateLimiter.getRemainingTime(identifier);
            logger.warn(`Login blocked (Rate Limit - User): ${identifier} from ${ip}`, 'SECURITY');
            throw { message: `该账号尝试次数过多，请${minutes}分钟后再试`, code: 'RATE_LIMIT' };
        }

        // 2. Verify User
        const user = database.verifyUser(identifier, password);

        if (!user) {
            loginRateLimiter.addAttempt(ip);
            loginRateLimiter.addAttempt(identifier);
            logger.warn(`Login failed: Invalid credentials for "${identifier}" from IP ${ip}`, 'AUTH');
            throw { message: '账号或密码错误', code: 'INVALID_CREDENTIALS' };
        }

        // 3. Check Ban Status
        if (user.is_banned) {
            const now = new Date();
            if (user.ban_expires && new Date(user.ban_expires) < now) {
                database.unbanUser(user.uuid);
                logger.info(`User automatically unbanned (Expired): ${user.username}`, 'AUTH');
            } else {
                const fullUser = database.getUserWithBanInfo(user.uuid);
                logger.warn(`Login rejected (Banned): ${user.username} from ${ip}. Reason: ${fullUser.ban_reason || 'N/A'}`, 'AUTH');
                throw {
                    message: '您已被封禁',
                    details: {
                        reason: fullUser.ban_reason || '未注明',
                        banner: fullUser.banned_by_name || '系统',
                        expires: fullUser.ban_expires
                    },
                    code: 'USER_BANNED'
                };
            }
        }

        // 4. Success - Reset Rate Limiter
        loginRateLimiter.reset(ip);
        loginRateLimiter.reset(identifier);

        // 5. Update Database
        database.updateUserLogin(user.uuid, ip);

        // 6. Generate JWT
        const token = jwt.sign(
            { uuid: user.uuid, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return { ...user, token };
    },

    register: (username, email, password, ip) => {
        // 1. Check Rate Limiter for registration
        if (registerRateLimiter.isBlocked(ip)) {
            const minutes = registerRateLimiter.getRemainingTime(ip);
            logger.warn(`Registration blocked (Rate Limit - IP): ${ip}`, 'SECURITY');
            throw { message: `注册频率过快，请${minutes}分钟后再试`, code: 'RATE_LIMIT' };
        }

        // 2. Security Check: Block IP if too many accounts are already banned
        const maxBannedPerIp = parseInt(database.getSetting('max_banned_accounts_per_ip', '3'));
        const currentlyBannedCount = database.countBannedUsersByIp(ip);

        if (currentlyBannedCount >= maxBannedPerIp) {
            registerRateLimiter.addAttempt(ip);
            throw {
                message: '您的 IP 关联了过多封禁账号，禁止注册新账号',
                code: 'IP_BANNED_LIMIT'
            };
        }

        // 3. Basic validation
        if (!username || !email || !password) {
            throw { message: '请完整填写注册信息', code: 'MISSING_FIELDS' };
        }

        // Check if exists
        if (database.findUserByUsername(username)) {
            throw { message: '该昵称已被使用', code: 'USERNAME_TAKEN' };
        }
        if (database.findUserByEmail(email)) {
            throw { message: '该邮箱已被注册', code: 'EMAIL_TAKEN' };
        }

        // Create user
        const user = database.createUser(username, email, password, ip);
        return user;
    }
};
