/**
 * Simple in-memory rate limiter to prevent brute-force attacks
 */
class RateLimiter {
    constructor(options = {}) {
        this.maxAttempts = options.maxAttempts || 5;
        this.resetTime = options.resetTime || 15 * 60 * 1000; // 15 minutes
        this.attempts = new Map();
    }

    /**
     * Update rate limiter options dynamically
     */
    setOptions(options) {
        if (options.maxAttempts !== undefined) this.maxAttempts = parseInt(options.maxAttempts);
        if (options.resetTime !== undefined) this.resetTime = parseInt(options.resetTime);
    }

    /**
     * Track a failed attempt
     * @param {string} key Unique identifier (IP or Username)
     */
    addAttempt(key) {
        const now = Date.now();
        const record = this.attempts.get(key) || { count: 0, firstAttempt: now };

        if (now - record.firstAttempt > this.resetTime) {
            record.count = 1;
            record.firstAttempt = now;
        } else {
            record.count++;
        }

        this.attempts.set(key, record);
    }

    /**
     * Check if a key is currently blocked
     * @param {string} key
     * @returns {boolean}
     */
    isBlocked(key) {
        const record = this.attempts.get(key);
        if (!record) return false;

        const now = Date.now();
        if (now - record.firstAttempt > this.resetTime) {
            this.attempts.delete(key);
            return false;
        }

        return record.count >= this.maxAttempts;
    }

    /**
     * Clear attempts for a key (e.g. after successful login)
     * @param {string} key
     */
    reset(key) {
        this.attempts.delete(key);
    }

    /**
     * Get remaining time until unblocked
     */
    getRemainingTime(key) {
        const record = this.attempts.get(key);
        if (!record) return 0;

        const remaining = this.resetTime - (Date.now() - record.firstAttempt);
        return Math.max(0, Math.ceil(remaining / 1000 / 60)); // in minutes
    }
}

// Create singleton instances for different purposes
export const loginRateLimiter = new RateLimiter({ maxAttempts: 5, resetTime: 15 * 60 * 1000 });
export const registerRateLimiter = new RateLimiter({ maxAttempts: 3, resetTime: 60 * 60 * 1000 }); // More strict for registration
export const chatRateLimiter = new RateLimiter({ maxAttempts: 10, resetTime: 30 * 1000 }); // 10 messages per 30 seconds

/**
 * Synchronize rate limiters with database settings
 */
export const syncRateLimiters = (database) => {
    try {
        const loginLimit = database.getSetting('login_max_attempts');
        if (loginLimit) loginRateLimiter.setOptions({ maxAttempts: loginLimit });

        const chatLimit = database.getSetting('chat_max_attempts');
        if (chatLimit) chatRateLimiter.setOptions({ maxAttempts: chatLimit });

        console.log('🛡️ Rate limiters synchronized with database');
    } catch (e) {
        console.error('Failed to sync rate limiters:', e);
    }
};
