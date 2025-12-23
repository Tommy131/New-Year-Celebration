import React, { useState } from 'react';
import { ShieldAlert, Settings, Plus, X as CloseIcon } from 'lucide-react';

export const FloatingActionMenu = ({ isAdmin, onOpenAdmin, onOpenTest }) => {
    const [isFabOpen, setIsFabOpen] = useState(false);

    const handleAdminClick = () => {
        onOpenAdmin();
        setIsFabOpen(false);
    };

    const handleTestClick = () => {
        onOpenTest();
        setIsFabOpen(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-3 translate-y-[-10px]">
            {isFabOpen && (
                <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {isAdmin && (
                        <div className="flex items-center gap-3 group">
                            <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">管理后台</span>
                            <button
                                onClick={handleAdminClick}
                                className="bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-yellow-400/50"
                            >
                                <ShieldAlert className="w-6 h-6" />
                            </button>
                        </div>
                    )}

                    {isAdmin && (
                        <div className="flex items-center gap-3 group">
                            <span className="bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md border border-white/20 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">控制面板</span>
                            <button
                                onClick={handleTestClick}
                                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-3 rounded-2xl shadow-2xl transition-all transform hover:scale-110 border border-white/30"
                            >
                                <Settings className="w-6 h-6" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            <button
                onClick={() => setIsFabOpen(!isFabOpen)}
                className={`p-5 rounded-[2rem] shadow-2xl transition-all transform hover:scale-110 active:scale-95 border border-white/30 backdrop-blur-md relative group animate-fab-float ${isFabOpen
                    ? 'bg-red-500 hover:bg-red-600 text-white rotate-45'
                    : 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 text-white ring-4 ring-white/10'
                    }`}
            >
                {/* Dynamic Ping Glow */}
                {!isFabOpen && (
                    <div className="absolute inset-0 rounded-[2rem] bg-pink-500/50 animate-ping opacity-75" />
                )}

                <div className="relative z-10">
                    {isFabOpen ? (
                        <CloseIcon className="w-8 h-8" />
                    ) : (
                        <div className="flex items-center gap-2">
                            <Plus className="w-10 h-10" />
                        </div>
                    )}
                </div>

                {/* Tooltip hint on hover */}
                {!isFabOpen && (
                    <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 pointer-events-none">
                        发现更多玩法 ✨
                    </div>
                )}
            </button>
        </div>
    );
};
