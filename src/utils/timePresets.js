/**
 * Time preset configurations for testing different times of day.
 * Used by TestPanel and potentially other time-related components.
 */
export const TIME_PRESETS = {
    midnight: { label: '深夜 (0:00)', hour: 0, minute: 0, icon: '🌙' },
    dawn: { label: '凌晨 (3:00)', hour: 3, minute: 0, icon: '🌃' },
    preSunrise: { label: '日出前 (5:45)', hour: 5, minute: 45, icon: '🌄' },
    sunrise: { label: '日出 (6:45)', hour: 6, minute: 45, icon: '🌅' },
    morning: { label: '上午 (9:00)', hour: 9, minute: 0, icon: '☀️' },
    noon: { label: '中午 (12:00)', hour: 12, minute: 0, icon: '🌤️' },
    afternoon: { label: '下午 (15:00)', hour: 15, minute: 0, icon: '☁️' },
    dusk: { label: '黄昏 (16:30)', hour: 16, minute: 30, icon: '🌆' },
    evening: { label: '傍晚 (17:30)', hour: 17, minute: 30, icon: '🌇' },
    night: { label: '晚上 (19:00)', hour: 19, minute: 0, icon: '🌃' },
};
