import React from 'react';

const ProgressBar = ({ progress, currentTime, duration, onChange, formatTime }) => (
    <div className="mb-3 no-drag">
        <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={onChange}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
            style={{
                background: `linear-gradient(to right, #ec4899 0%, #ec4899 ${progress}%, rgba(255,255,255,0.2) ${progress}%, rgba(255,255,255,0.2) 100%)`
            }}
        />
        <div className="flex justify-between text-xs text-purple-300 mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
        </div>
    </div>
);

export default ProgressBar;
