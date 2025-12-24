/**
 * SoundManager - 音效管理中心
 * 负责音频资源的预加载、播放控制以及全局音量管理
 */
import { logger } from '../utils/logger';


// 导入所有音频文件 (Vite 会在构建时处理这些导入)
import successSound from '../assets/sounds/success.mp3';
import errorSound from '../assets/sounds/error.mp3';
import notificationSound from '../assets/sounds/notification.mp3';
import confettiSound from '../assets/sounds/confetti.mp3';
import chimeSound from '../assets/sounds/chime.mp3';
import alertSound from '../assets/sounds/alert.mp3';
import popSound from '../assets/sounds/pop.mp3';
import wishSound from '../assets/sounds/wish.mp3';
import newYearSound from '../assets/sounds/happy-new-year.mp3';
import newYearBgSound from '../assets/sounds/celebration.mp3';
import fireworks1Sound from '../assets/sounds/fireworks-1.mp3';
import fireworks2Sound from '../assets/sounds/fireworks-2.mp3';
import fireworks3Sound from '../assets/sounds/fireworks-3.mp3';
import fireworks4Sound from '../assets/sounds/fireworks-4.mp3';
import niceSound from '../assets/sounds/nice.mp3';
import heartbeatSound from '../assets/sounds/heartbeat.mp3';
import countdownSound from '../assets/sounds/countdown.mp3';
import cameraShutterSound from '../assets/sounds/camera-shutter.mp3';

class SoundManager {
    constructor() {
        this.sounds = new Map();
        this.volume = 0.5;
        this.isMuted = false;
        this.isUnlocked = false;
        this.lastFailedNewYear = false;
        this.isAudioBlocked = false; // 通用的音频拦截标志位

        // 烟花音效轮播索引
        this.fireworksIndex = 0;
        this.fireworksSounds = [fireworks1Sound, fireworks2Sound, fireworks3Sound, fireworks4Sound];

        // 预定义音效配置 (使用导入的音频文件)
        this.SOUND_TYPES = {
            // 成功 / 正向反馈
            SUCCESS: successSound,
            // 错误
            ERROR: errorSound,
            // 通知
            NOTIFICATION: notificationSound,
            // 彩带 / 庆祝
            CONFETTI: confettiSound,
            // 清脆提示音
            CHIME: chimeSound,
            // 警报
            ALERT: alertSound,
            // 弹出 / 轻量反馈
            POP: popSound,
            // 祝福 / 许愿
            WISH: wishSound,
            // 新年 / 节庆（避免长音乐，改为节日提示）
            NEW_YEAR: newYearSound,
            // 新年背景音乐
            NEW_YEAR_BG: newYearBgSound,
            // 烟花（轮播播放 fireworks-1~4）
            FIREWORKS: fireworks1Sound, // 默认值，实际使用 playFireworks() 方法
            // 关键词命中
            NICE: niceSound,
            // 心跳
            HEARTBEAT: heartbeatSound,
            // 倒计时
            COUNTDOWN: countdownSound,
            // 相机快门
            CAMERA_SHUTTER: cameraShutterSound
        };

        // 绑定外部 API
        this.play = this.play.bind(this);
        this.playFireworks = this.playFireworks.bind(this);
        this.playNewYear = this.playNewYear.bind(this);
        this.unlockAudio = this.unlockAudio.bind(this);

        // 注册全局交互监听器以解锁浏览器自动播放限制
        if (typeof document !== 'undefined') {
            const unlock = () => {
                this.unlockAudio();
                // 只有成功解锁后才移除监听器，如果由于某些原因失败了，下次点击还能重试
                if (this.isUnlocked) {
                    ['click', 'touchstart', 'mousedown', 'pointerdown', 'touchend'].forEach(evt => {
                        document.removeEventListener(evt, unlock);
                    });
                }
            };

            ['click', 'touchstart', 'mousedown', 'pointerdown', 'touchend'].forEach(evt => {
                document.addEventListener(evt, unlock, { passive: true });
            });
        }
    }

    /**
     * 手动触发一个空音效来“欺骗”浏览器授权自动播放
     */
    unlockAudio() {
        if (this.isUnlocked) return;
        logger.log('[SoundManager] 检测到用户交互，正在尝试解锁全局音频...');

        const silentAudio = new Audio();
        silentAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==';
        silentAudio.play().then(() => {
            logger.log('[SoundManager] 全局音频已成功解锁 ✅');
            this.isUnlocked = true;
            this.isAudioBlocked = false; // 解锁后清除拦截标志
            // 解锁后，如果之前有因为拦截而失败的新年音效，可以尝试在这里补发一次
            if (this.lastFailedNewYear) {
                logger.log('[SoundManager] 正在补发之前失败的新年音效...');
                this.playNewYear();
                this.lastFailedNewYear = false;
            }
        }).catch(e => {
            logger.warn('[SoundManager] 全局音频解锁失败:', e.message);
        });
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
                if (err.name === 'NotAllowedError') {
                    this.isAudioBlocked = true; // 触发拦截警告
                    logger.warn(`[SoundManager] 浏览器拦截了自动播放 (${soundType})，等待用户交互解锁。`);
                } else {
                    logger.warn(`[SoundManager] 播放失败 (${soundType}):`, err.message);
                }
            });

            return audio;
        } catch (e) {
            logger.error(`[SoundManager] 无法播放音效: ${soundType}`, e);
        }
    }

    /**
     * 播放烟花音效（轮播 fireworks-1~4）
     * @param {Object} options - 自定义选项 (volume, loop)
     */
    playFireworks(options = {}) {
        if (this.isMuted) return;

        // 获取当前烟花音效
        const fireworkSound = this.fireworksSounds[this.fireworksIndex];

        // 更新索引，循环到下一个
        this.fireworksIndex = (this.fireworksIndex + 1) % this.fireworksSounds.length;

        try {
            const audio = new Audio(fireworkSound);
            audio.volume = options.volume !== undefined ? options.volume : this.volume;
            audio.loop = options.loop || false;

            audio.play().catch(err => {
                logger.warn(`[SoundManager] 烟花音效播放失败 (${this.fireworksIndex}):`, err.message);
            });

            return audio;
        } catch (e) {
            logger.error(`[SoundManager] 无法播放烟花音效`, e);
        }
    }

    /**
     * 播放新年特效音效（只播放 happy-new-year 主音效）
     * 背景音乐由 MusicPlayer 组件播放，用户可自行控制
     * @param {Object} options - 自定义选项 (volume, loop)
     */
    playNewYear(options = {}) {
        if (this.isMuted) return;

        try {
            // 播放主音效 (happy-new-year)
            const mainAudio = new Audio(this.SOUND_TYPES.NEW_YEAR);
            mainAudio.volume = options.volume !== undefined ? options.volume : this.volume;
            mainAudio.loop = false;

            mainAudio.play().catch(err => {
                if (err.name === 'NotAllowedError') {
                    this.lastFailedNewYear = true; // 记录失败，等待解锁后重试
                    logger.warn(`[SoundManager] 新年音效被拦截，已加入补发对列。`);
                } else {
                    logger.warn(`[SoundManager] 新年主音效播放失败:`, err.message);
                }
            });

            return mainAudio;
        } catch (e) {
            logger.error(`[SoundManager] 无法播放新年音效`, e);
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
  const { playSuccess, playError, playNotification, playConfetti, playChime, playAlert, playPop, playWish, playNewYear, playFireworks, playNice, playHeartbeat, playCountdown, playCameraShutter } = useSound();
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
        <button onClick={playNice}>NICE</button>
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