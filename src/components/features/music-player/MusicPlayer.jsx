import React, { useRef, useEffect } from 'react';
import { Music, ChevronLeft, ChevronRight, GripVertical } from 'lucide-react';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import PlayerControls from './components/PlayerControls';
import ProgressBar from './components/ProgressBar';
import VolumeControl from './components/VolumeControl';
import PlaylistContent from './components/PlaylistContent';
import StatusTooltip from './components/StatusTooltip';
import { musicPlayerController } from '../../../services/musicPlayerController';
import { soundManager } from '../../../services/soundManager';
import { logger } from '../../../utils/logger';

import celebrationBgMusic from '../../../assets/sounds/celebration.mp3';

const PLAYLIST = [
    { title: "新年庆祝", artist: "节日音乐", duration: "2:40", src: celebrationBgMusic },
    { title: "夏日清晨", artist: "纯音乐", duration: "3:45", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
];

const MusicPlayer = () => {
    const playerRef = useRef(null);
    const { state, controls, audioRef } = useAudioPlayer(PLAYLIST);

    const {
        isPlaying, currentTime, duration, volume, isMuted,
        currentTrack, isExpanded, showPlaylist, position,
        yPosition, isDragging, showTooltip, progress
    } = state;

    const {
        setIsExpanded, setShowPlaylist, setShowTooltip,
        togglePlay, handleProgressChange, handleVolumeChange,
        toggleMute, skipTrack, switchSide, handleMouseDown,
        setCurrentTrack, formatTime, handleCloseTooltip
    } = controls;

    // 注册到全局控制器，允许外部控制播放
    useEffect(() => {
        const unregister = musicPlayerController.register({
            playNewYearMusic: () => {
                // 切换到第一首（新年庆祝音乐）并播放
                setCurrentTrack(0);
                setTimeout(() => {
                    if (audioRef.current) {
                        audioRef.current.play().catch(err => {/* console.error("播放失败:", err) */ });
                    }
                }, 100);
            },
            pause: () => {
                if (audioRef.current && isPlaying) {
                    audioRef.current.pause();
                }
            },
            play: () => {
                if (audioRef.current && !isPlaying) {
                    audioRef.current.play().catch(err => {
                        if (err.name === 'NotAllowedError') {
                            soundManager.isAudioBlocked = true;
                        }
                        logger.error("播放失败:", err);
                    });
                }
            }
        });

        return unregister;
    }, [setCurrentTrack, audioRef, isPlaying]);

    const positionStyles = {
        left: position === 'left' ? (isExpanded ? '0' : '-320px') : 'auto',
        right: position === 'right' ? (isExpanded ? '0' : '-320px') : 'auto',
        top: `${yPosition}%`,
    };

    return (
        <div className="music-player-container pointer-events-none fixed inset-0 z-50 overflow-hidden">
            <audio
                ref={audioRef}
                src={PLAYLIST[currentTrack]?.src}
            />

            {/* 迷你播放器 (Widget) */}
            <div
                ref={playerRef}
                style={positionStyles}
                className="fixed transform -translate-y-1/2 transition-all duration-300 ease-in-out pointer-events-auto"
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
            >
                {/* 浮动提示气泡 */}
                {showTooltip && !isExpanded && (
                    <StatusTooltip
                        position={position}
                        onClose={handleCloseTooltip}
                    />
                )}

                {/* 展开/收起按钮 */}
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={`absolute ${position === 'left' ? '-right-10' : '-left-10'} top-1/2 -translate-y-1/2 bg-gradient-to-r from-pink-500 to-purple-600 p-2 rounded-full shadow-lg hover:scale-110 transition-transform no-drag`}
                >
                    {position === 'left' ? (
                        isExpanded ? <ChevronLeft className="w-5 h-5 text-white" /> : <ChevronRight className="w-5 h-5 text-white" />
                    ) : (
                        isExpanded ? <ChevronRight className="w-5 h-5 text-white" /> : <ChevronLeft className="w-5 h-5 text-white" />
                    )}
                </button>

                {/* 主播放器卡片 */}
                <div className={`w-80 bg-gradient-to-br from-purple-900/95 to-pink-900/95 backdrop-blur-xl shadow-2xl border border-white/10 ${position === 'left' ? 'rounded-r-2xl' : 'rounded-l-2xl'
                    } transition-all duration-300`}>

                    {/* Header: 拖动手柄和切换按钮 */}
                    <div className="flex items-center justify-between p-3 border-b border-white/10 cursor-move">
                        <div className="flex items-center gap-2">
                            <GripVertical className="w-4 h-4 text-white/50" />
                            <span className="text-white/70 text-xs">拖动调整位置</span>
                        </div>
                        <button
                            onClick={switchSide}
                            className="text-white/70 hover:text-white transition-colors no-drag"
                            title="切换侧边"
                        >
                            {position === 'left' ? '→' : '←'}
                        </button>
                    </div>

                    {/* Content: 封面和信息 */}
                    <div className="p-4">
                        <div className="w-full h-32 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl shadow-lg flex items-center justify-center mb-3">
                            <Music className="w-16 h-16 text-white/80" />
                        </div>

                        <div className="text-center mb-3">
                            <h3 className="text-white font-semibold text-sm truncate">{PLAYLIST[currentTrack].title}</h3>
                            <p className="text-purple-300 text-xs">{PLAYLIST[currentTrack].artist}</p>
                        </div>

                        <ProgressBar
                            progress={progress}
                            currentTime={currentTime}
                            duration={duration}
                            onChange={handleProgressChange}
                            formatTime={formatTime}
                        />

                        <PlayerControls
                            isPlaying={isPlaying}
                            onPlayPause={togglePlay}
                            onSkip={skipTrack}
                        />

                        <VolumeControl
                            isMuted={isMuted}
                            volume={volume}
                            onVolumeChange={handleVolumeChange}
                            onToggleMute={toggleMute}
                        />

                        <PlaylistContent
                            playlist={PLAYLIST}
                            currentTrack={currentTrack}
                            onTrackSelect={setCurrentTrack}
                            showPlaylist={showPlaylist}
                            setShowPlaylist={setShowPlaylist}
                        />
                    </div>
                </div>
            </div>

            <style>{`
                input[type="range"]::-webkit-slider-thumb {
                  appearance: none;
                  width: 12px;
                  height: 12px;
                  border-radius: 50%;
                  background: #ec4899;
                  cursor: pointer;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                }
                input[type="range"]::-moz-range-thumb {
                  width: 12px;
                  height: 12px;
                  border-radius: 50%;
                  background: #ec4899;
                  cursor: pointer;
                  border: none;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                }
                .cursor-move {
                  cursor: move;
                }

                /* 美化滚动条 */
                .playlist-scroll::-webkit-scrollbar {
                  width: 6px;
                }
                .playlist-scroll::-webkit-scrollbar-track {
                  background: rgba(255, 255, 255, 0.05);
                  border-radius: 3px;
                }
                .playlist-scroll::-webkit-scrollbar-thumb {
                  background: linear-gradient(180deg, #ec4899, #a855f7);
                  border-radius: 3px;
                }
                .playlist-scroll::-webkit-scrollbar-thumb:hover {
                  background: linear-gradient(180deg, #f472b6, #c084fc);
                }

                /* 气泡动画 */
                @keyframes fadeInBounce {
                  0% { opacity: 0; transform: translateY(-10px); }
                  100% { opacity: 1; transform: translateY(0); }
                }

                .animate-bounce {
                  animation: fadeInBounce 0.6s ease-out, bounce 2s infinite 1s;
                }

                @keyframes bounce {
                  0%, 100% { transform: translateY(0); }
                  50% { transform: translateY(-10px); }
                }
            `}</style>
        </div>
    );
};

export default MusicPlayer;