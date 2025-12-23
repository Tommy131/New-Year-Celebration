import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const VolumeControl = ({ isMuted, volume, onVolumeChange, onToggleMute }) => (
    <div className="flex items-center gap-2 mb-3 no-drag">
        <button onClick={onToggleMute} className="text-white hover:text-pink-400 transition-colors">
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume * 100}
            onChange={onVolumeChange}
            className="flex-1 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
            style={{
                background: `linear-gradient(to right, #ec4899 0%, #ec4899 ${isMuted ? 0 : volume * 100}%, rgba(255,255,255,0.2) ${isMuted ? 0 : volume * 100}%, rgba(255,255,255,0.2) 100%)`
            }}
        />
    </div>
);

export default VolumeControl;
