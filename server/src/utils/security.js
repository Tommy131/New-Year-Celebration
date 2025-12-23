/**
 * Security Utilities
 */
export const securityUtils = {
    /**
     * Validate and sanitize CSS color strings
     * Only allows hex, rgb, or basic named colors
     */
    sanitizeColor: (color) => {
        if (!color || typeof color !== 'string') return '#FFFFFF';

        // Match Hex: #FFF or #FFFFFF
        const hexRegex = /^#([A-Fa-f0-9]{3}){1,2}$/;
        // Match RGB: rgb(255, 255, 255)
        const rgbRegex = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/;

        if (hexRegex.test(color) || rgbRegex.test(color)) {
            return color;
        }

        // Basic named colors whitelist
        const safeNamedColors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'white', 'black', 'gray', 'gold'];
        if (safeNamedColors.includes(color.toLowerCase())) {
            return color.toLowerCase();
        }

        return '#FFFFFF'; // Fallback
    },

    /**
     * Truncate long strings to prevent DoS/UI break
     */
    truncate: (text, maxLength = 500) => {
        if (!text || typeof text !== 'string') return '';
        return text.substring(0, maxLength);
    },

    /**
     * Basic input validation helper
     */
    validateInput: (payload, schema) => {
        for (const [key, rules] of Object.entries(schema)) {
            const value = payload[key];

            if (rules.required && (value === undefined || value === null || value === '')) {
                throw new Error(`Field ${key} is required`);
            }

            if (value !== undefined && value !== null) {
                if (rules.type && typeof value !== rules.type) {
                    throw new Error(`Field ${key} must be of type ${rules.type}`);
                }
                if (rules.maxLength && value.length > rules.maxLength) {
                    throw new Error(`Field ${key} exceeds maximum length of ${rules.maxLength}`);
                }
            }
        }
    }
};
