import { useCallback } from 'react';
import { soundManager } from '../services/soundManager';

/**
 * useSound - 音效调用 Hook
 * 方便在组件中快速触发预定义音效
 */
export const useSound = () => {
    const play = useCallback((soundType, options) => {
        return soundManager.play(soundType, options);
    }, []);

    const playSuccess = useCallback(() => play('SUCCESS'), [play]);
    const playError = useCallback(() => play('ERROR'), [play]);
    const playNotification = useCallback(() => play('NOTIFICATION'), [play]);
    const playConfetti = useCallback(() => play('CONFETTI'), [play]);
    const playChime = useCallback(() => play('CHIME'), [play]);
    const playAlert = useCallback(() => play('ALERT'), [play]);
    const playPop = useCallback(() => play('POP'), [play]);
    const playWish = useCallback(() => play('WISH'), [play]);

    // 新年特效：同时播放 happy-new-year 和背景音乐
    const playNewYear = useCallback((options) => soundManager.playNewYear(options), []);

    // 烟花音效：轮播播放 fireworks-1~4
    const playFireworks = useCallback((options) => soundManager.playFireworks(options), []);

    const playNice = useCallback((options) => play('NICE', options), [play]);
    const playHeartbeat = useCallback((options) => play('HEARTBEAT', options), [play]);
    const playCountdown = useCallback((options) => play('COUNTDOWN', options), [play]);
    const playCamera = useCallback((options) => play('CAMERA_SHUTTER', {volume: 1, ...options}), [play]);

    return {
        play,
        playSuccess,
        playError,
        playNotification,
        playConfetti,
        playChime,
        playAlert,
        playPop,
        playWish,
        playNewYear,
        playFireworks,
        playNice,
        playHeartbeat,
        playCountdown,
        playCamera,
        soundManager // 暴露原管理器以支持更高级控制
    };
};
