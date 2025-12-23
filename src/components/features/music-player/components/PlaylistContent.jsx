import React from 'react';
import { Music, ChevronUp, ChevronDown } from 'lucide-react';

const PlaylistContent = ({ playlist, currentTrack, onTrackSelect, showPlaylist, setShowPlaylist }) => (
    <>
        <button
            onClick={() => setShowPlaylist(!showPlaylist)}
            className="w-full flex items-center justify-center gap-2 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white text-sm no-drag"
        >
            <span>播放列表</span>
            {showPlaylist ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showPlaylist && (
            <div className="border-t border-white/10 max-h-64 overflow-y-auto playlist-scroll mt-2">
                {playlist.map((track, index) => (
                    <div
                        key={index}
                        onClick={() => {
                            onTrackSelect(index);
                            setShowPlaylist(false);
                        }}
                        className={`flex items-center gap-3 p-3 cursor-pointer transition-colors no-drag ${currentTrack === index ? 'bg-white/20' : 'hover:bg-white/10'
                            } ${index !== playlist.length - 1 ? 'border-b border-white/5' : ''}`}
                    >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${currentTrack === index ? 'bg-gradient-to-br from-pink-500 to-purple-600' : 'bg-white/10'
                            }`}>
                            <Music className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">{track.title}</p>
                            <p className="text-purple-300 text-xs truncate">{track.artist}</p>
                        </div>
                        <span className="text-purple-300 text-xs flex-shrink-0">{track.duration}</span>
                    </div>
                ))}
            </div>
        )}
    </>
);

export default PlaylistContent;
