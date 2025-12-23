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
            // 成功 / 正向反馈
            SUCCESS: 'https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg',
            // 错误
            ERROR: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Beep-09.ogg',
            // 通知
            NOTIFICATION: 'https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg',
            // 彩带 / 庆祝
            CONFETTI: 'https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg',
            // 清脆提示音
            CHIME: 'https://actions.google.com/sounds/v1/cartoon/descending_whistle_3.ogg', // 都不能放
            // 警报
            ALERT: 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg',
            // 弹出 / 轻量反馈
            POP: 'https://actions.google.com/sounds/v1/cartoon/pop.ogg',
            // 祝福 / 许愿
            WISH: 'https://actions.google.com/sounds/v1/cartoon/bright_bell.ogg', // 都不能放
            // 新年 / 节庆（避免长音乐，改为节日提示）
            NEW_YEAR: 'https://actions.google.com/sounds/v1/holiday/jingle_bells.ogg', // 都不能放
            // 烟花（用卡通爆破，避免真实爆炸声过大）
            FIREWORKS: 'https://actions.google.com/sounds/v1/cartoon/firework_burst.ogg', // 都不能放
            // 关键词命中
            KEYWORD: 'https://actions.google.com/sounds/v1/cartoon/slide_whistle_to_drum_hit.ogg', // 都不能放
            // 心跳（用低频敲击模拟，更稳定）
            HEARTBEAT: 'https://actions.google.com/sounds/v1/foley/heartbeat.ogg', // 都不能放
            // 倒计时（不要用语音，浏览器最稳）
            COUNTDOWN: 'https://actions.google.com/sounds/v1/cartoon/clock_tick.ogg', // 都不能放
            // 相机快门
            CAMERA_SHUTTER: 'https://actions.google.com/sounds/v1/camera/camera_shutter_click_01.ogg' // 都不能放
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


/* 测试方法
// SoundButtons.jsx
import React from 'react';
import {
  useSound
} from './hooks/useSound';

function App() {
  const { playSuccess, playError, playNotification, playConfetti, playChime, playAlert, playPop, playWish, playNewYear, playFireworks, playKeyword, playHeartbeat, playCountdown, playCameraShutter } = useSound();
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        <button onClick={playSuccess}>SUCCESS</button>
        <button onClick={playError}>ERROR</button>
        <button onClick={playNotification}>NOTIFICATION</button>
        <button onClick={playConfetti}>CONFETTI</button>
        <button onClick={playChime}>CHIME</button>
        <button onClick={playAlert}>ALERT</button>
        <button onClick={playPop}>POP</button>
        <button onClick={playWish}>WISH</button>
        <button onClick={playNewYear}>NEW YEAR</button>
        <button onClick={playFireworks}>FIREWORKS</button>
        <button onClick={playKeyword}>KEYWORD</button>
        <button onClick={playHeartbeat}>HEARTBEAT</button>
        <button onClick={playCountdown}>COUNTDOWN</button>
        <button onClick={playCameraShutter}>CAMERA</button>
      </div>
      <button onClick={playCountdown}>外部调用倒计时音</button>
    </>
  );
}

export default App;
*/