import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';
import { SOCKET_URL } from '../../../../services/socket';
import './voice.css';

export const VoicePlayer = ({ filePath, duration, username }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const audioRef = useRef(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime);
        };

        const handleEnded = () => {
            setIsPlaying(false);
            setCurrentTime(0);
        };

        const handleLoadStart = () => {
            setIsLoading(true);
        };

        const handleCanPlay = () => {
            setIsLoading(false);
            setError(null);
        };

        const handleError = (e) => {
            setIsLoading(false);
            setIsPlaying(false);
            setError('语音加载失败');
            console.error('Audio error:', e);
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('loadstart', handleLoadStart);
        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('error', handleError);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('loadstart', handleLoadStart);
            audio.removeEventListener('canplay', handleCanPlay);
            audio.removeEventListener('error', handleError);
        };
    }, []);

    const fetchAudio = async () => {
        if (audioRef.current?.src) return;

        setIsLoading(true);
        setError(null);

        const savedAuth = localStorage.getItem('userAuth');
        let token = null;

        if (savedAuth) {
            try {
                const data = JSON.parse(savedAuth);
                token = data.token;
            } catch (e) {
                console.error('解析认证信息失败:', e);
            }
        }

        const baseUrl = SOCKET_URL || '';
        const fullPath = filePath.startsWith('http') ? filePath : `${baseUrl}${filePath}`;

        try {
            const response = await fetch(fullPath, {
                headers: {
                    'Authorization': token ? `Bearer ${token}` : ''
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            if (audioRef.current) {
                audioRef.current.src = url;
            }
        } catch (err) {
            console.error('获取语音文件失败:', err);
            setError('加载失败');
        } finally {
            setIsLoading(false);
        }
    };

    const togglePlay = async () => {
        const audio = audioRef.current;
        if (!audio || error) return;

        try {
            if (!audio.src || audio.src === window.location.href) {
                await fetchAudio();
            }

            if (isPlaying) {
                audio.pause();
                setIsPlaying(false);
            } else {
                await audio.play();
                setIsPlaying(true);
            }
        } catch (err) {
            console.error('播放失败:', err);
            setError('播放失败');
            setIsPlaying(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className="voice-player">
            <button
                onClick={togglePlay}
                disabled={isLoading || error}
                className="play-button"
                aria-label={isPlaying ? '暂停' : '播放'}
            >
                {isLoading ? (
                    <div className="loading-spinner"></div>
                ) : error ? (
                    <Volume2 className="w-4 h-4 text-red-500" />
                ) : isPlaying ? (
                    <Pause className="w-4 h-4" />
                ) : (
                    <Play className="w-4 h-4" />
                )}
            </button>

            <div className="waveform-container">
                <div className="waveform">
                    {/* 简单的波形可视化 */}
                    {[...Array(20)].map((_, i) => (
                        <div
                            key={i}
                            className="waveform-bar"
                            style={{
                                height: `${Math.random() * 60 + 40}%`,
                                opacity: i / 20 < progress / 100 ? 1 : 0.3
                            }}
                        />
                    ))}
                </div>
                <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>

            <div className="time-display">
                <span className="current-time">{formatTime(currentTime)}</span>
                <span className="separator">/</span>
                <span className="total-time">{formatTime(duration)}</span>
            </div>

            <audio
                ref={audioRef}
                preload="none"
            />

            {error && (
                <div className="error-message" title={error}>
                    ⚠️
                </div>
            )}
        </div>
    );
};
