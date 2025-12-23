import React from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

const PlayerControls = ({ isPlaying, onPlayPause, onSkip }) => (
    <div className="flex items-center justify-center gap-4 mb-3 no-drag">
        <button
            onClick={() => onSkip(-1)}
            className="text-white hover:text-pink-400 transition-colors"
            title="上一首"
        >
            <SkipBack className="w-5 h-5" />
        </button>

        <button
            onClick={onPlayPause}
            className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-full p-3 hover:scale-110 transition-transform shadow-lg"
            title={isPlaying ? "暂停" : "播放"}
        >
            {isPlaying ? (
                <Pause className="w-5 h-5 text-white" fill="white" />
            ) : (
                <Play className="w-5 h-5 text-white" fill="white" />
            )}
        </button>

        <button
            onClick={() => onSkip(1)}
            className="text-white hover:text-pink-400 transition-colors"
            title="下一首"
        >
            <SkipForward className="w-5 h-5" />
        </button>
    </div>
);

export default PlayerControls;
