/**
 * MusicPlayer 控制器
 * 提供全局控制 MusicPlayer 的方法
 */

class MusicPlayerController {
    constructor() {
        this.listeners = [];
    }

    /**
     * 注册监听器（由 MusicPlayer 组件调用）
     */
    register(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    /**
     * 播放新年庆祝音乐（第一首）
     */
    playNewYearMusic() {
        this.listeners.forEach(listener => {
            if (listener.playNewYearMusic) {
                listener.playNewYearMusic();
            }
        });
    }

    /**
     * 暂停播放
     */
    pause() {
        this.listeners.forEach(listener => {
            if (listener.pause) {
                listener.pause();
            }
        });
    }

    /**
     * 继续播放
     */
    play() {
        this.listeners.forEach(listener => {
            if (listener.play) {
                listener.play();
            }
        });
    }
}

export const musicPlayerController = new MusicPlayerController();
