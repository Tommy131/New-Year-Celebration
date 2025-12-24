import { useState, useRef, useEffect } from 'react';
import { logger } from '../../../../utils/logger';

export const useAudioPlayer = (playlist) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.7);
    const [isMuted, setIsMuted] = useState(false);
    const [currentTrack, setCurrentTrack] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);
    const [showPlaylist, setShowPlaylist] = useState(false);
    const [position, setPosition] = useState('right'); // 'left' or 'right'
    const [yPosition, setYPosition] = useState(50); // percentage from top
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [showTooltip, setShowTooltip] = useState(() => {
        // 从 localStorage 读取用户是否已关闭过提示
        const hasClosedTooltip = localStorage.getItem('musicPlayerTooltipClosed');
        return hasClosedTooltip !== 'true';
    });

    const audioRef = useRef(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.volume = isMuted ? 0 : volume;

            const updateTime = () => setCurrentTime(audio.currentTime);
            const updateDuration = () => setDuration(audio.duration);
            const handleEnded = () => skipTrack(1);

            // 🔧 监听 play 和 pause 事件，同步 isPlaying 状态
            const handlePlay = () => setIsPlaying(true);
            const handlePause = () => setIsPlaying(false);

            audio.addEventListener('timeupdate', updateTime);
            audio.addEventListener('loadedmetadata', updateDuration);
            audio.addEventListener('ended', handleEnded);
            audio.addEventListener('play', handlePlay);
            audio.addEventListener('pause', handlePause);

            return () => {
                audio.removeEventListener('timeupdate', updateTime);
                audio.removeEventListener('loadedmetadata', updateDuration);
                audio.removeEventListener('ended', handleEnded);
                audio.removeEventListener('play', handlePlay);
                audio.removeEventListener('pause', handlePause);
            };
        }
    }, [volume, isMuted, currentTrack]);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play().catch(err => logger.error("Playback failed:", err));
        }
        // 🔧 不再手动设置 isPlaying，由 play/pause 事件监听器自动处理
    };

    const handleProgressChange = (e) => {
        const audio = audioRef.current;
        if (!audio) return;
        const newTime = (e.target.value / 100) * duration;
        audio.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const handleVolumeChange = (e) => {
        const newVolume = e.target.value / 100;
        setVolume(newVolume);
        if (audioRef.current) {
            audioRef.current.volume = newVolume;
        }
        if (newVolume > 0 && isMuted) {
            setIsMuted(false);
        }
    };

    const toggleMute = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isMuted) {
            audio.volume = volume;
            setIsMuted(false);
        } else {
            audio.volume = 0;
            setIsMuted(true);
        }
    };

    const skipTrack = (direction) => {
        let newTrack = currentTrack + direction;
        if (newTrack < 0) newTrack = playlist.length - 1;
        if (newTrack >= playlist.length) newTrack = 0;

        const wasPlaying = isPlaying;
        setCurrentTrack(newTrack);
        setCurrentTime(0);

        // Wait for next tick to play the new track if it was already playing
        if (wasPlaying) {
          setTimeout(() => {
            if (audioRef.current) {
              audioRef.current.play().catch(err => logger.error("Playback failed:", err));
            }
          }, 0);
        }
    };

    const switchSide = () => {
        setPosition(prev => prev === 'left' ? 'right' : 'left');
    };

    const handleMouseDown = (e) => {
        if (e.target.closest('.no-drag')) return;
        setIsDragging(true);
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        setDragStart({ x: clientX, y: clientY });
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;

        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;

        const deltaY = clientY - dragStart.y;
        const windowHeight = window.innerHeight;
        const deltaPercent = (deltaY / windowHeight) * 100;

        let newY = yPosition + deltaPercent;
        newY = Math.max(5, Math.min(85, newY));

        setYPosition(newY);
        setDragStart({ x: clientX, y: clientY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.addEventListener('touchmove', handleMouseMove);
            document.addEventListener('touchend', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                document.removeEventListener('touchmove', handleMouseMove);
                document.removeEventListener('touchend', handleMouseUp);
            };
        }
    }, [isDragging, dragStart, yPosition]);

    useEffect(() => {
        if (isExpanded && showTooltip) {
            const timer = setTimeout(() => setShowTooltip(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [isExpanded, showTooltip]);

    const handleCloseTooltip = () => {
        setShowTooltip(false);
        localStorage.setItem('musicPlayerTooltipClosed', 'true');
    };

    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return {
        state: {
            isPlaying, currentTime, duration, volume, isMuted,
            currentTrack, isExpanded, showPlaylist, position,
            yPosition, isDragging, showTooltip, progress
        },
        controls: {
            setIsExpanded, setShowPlaylist, setShowTooltip,
            togglePlay, handleProgressChange, handleVolumeChange,
            toggleMute, skipTrack, switchSide, handleMouseDown,
            setCurrentTrack, formatTime, handleCloseTooltip
        },
        audioRef
    };
};
