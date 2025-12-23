/**
 * SoundManager - 音效管理中心
 * 负责音频资源的预加载、播放控制以及全局音量管理
 */

class SoundManager {
    constructor() {
        this.sounds = new Map();
        this.volume = 0.5;
        this.isMuted = false;

        // 预定义音效配置 (优先使用 Wikipedia/Commons 等稳定长效链接)
        this.SOUND_TYPES = {
            SUCCESS: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Beep-07.ogg',
            ERROR: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Beep-09.ogg',
            NOTIFICATION: 'https://upload.wikimedia.org/wikipedia/commons/2/2c/Bell_Notification.ogg',
            CONFETTI: 'https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg',
            CHIME: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Chime_sound.ogg',
            ALERT: 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg',
            POP: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Pop_sound.ogg', // 啵的一声 (Pop)
            WISH: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Bell-ringing.ogg',
            NEW_YEAR: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Winter_celebration_music.ogg',
            FIREWORKS: 'https://actions.google.com/sounds/v1/explosions/distant_artillery_explosion.ogg',
            KEYWORD: 'https://upload.wikimedia.org/wikipedia/commons/e/e9/Success_sound_effect.ogg',
            HEARTBEAT: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Heartbeat_Sound.ogg',
            COUNTDOWN: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Human_Voice_Count_Down_10_to_0.ogg', // 假设存在该链接或相似替代
            CAMERA_SHUTTER: 'https://upload.wikimedia.org/wikipedia/commons/3/3b/Camera_shutter_click_01.ogg' // 相机快门音效
        };

        // 绑定外部 API
        this.play = this.play.bind(this);
    }

    /**
     * 播放指定类型的音效
     * @param {string} soundType - SoundManager.SOUND_TYPES 中的类型
     * @param {Object} options - 自定义选项 (volume, loop)
     */
    play(soundType, options = {}) {
        if (this.isMuted) return;

        const path = this.SOUND_TYPES[soundType] || soundType;

        try {
            const audio = new Audio(path);
            audio.volume = options.volume !== undefined ? options.volume : this.volume;
            audio.loop = options.loop || false;

            audio.play().catch(err => {
                // 捕获浏览器自动播放限制导致的错误
                console.warn(`[SoundManager] 播放失败 (${soundType}):`, err.message);
            });

            return audio;
        } catch (e) {
            console.error(`[SoundManager] 无法播放音效: ${soundType}`, e);
        }
    }

    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, value));
    }

    setMuted(muted) {
        this.isMuted = muted;
    }

    getTypes() {
        return this.SOUND_TYPES;
    }
}

export const soundManager = new SoundManager();
