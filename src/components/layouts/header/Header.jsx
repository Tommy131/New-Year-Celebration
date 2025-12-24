import React, { useState, useEffect } from 'react';
import { Users, Globe, LogOut } from 'lucide-react';
import { useTimezoneToggle } from './useTimezoneToggle';
import { OnlineUsersModal } from './OnlineUsersModal';
import { FloatingTooltip } from '../../ui/common/FloatingTooltip';
import { API_CONFIG } from '../../../api.config.js';

export const Header = ({
  displayTimezone,
  setDisplayTimezone,
  onlineCount,
  onlineUsers = [],
  guestInfo = null,
  onLogout,
  currentView,
  onViewChange
}) => {
  const [showOnlineModal, setShowOnlineModal] = useState(false);
  const [showNavTooltip, setShowNavTooltip] = useState(false);
  const { label: timezoneLabel, toggle: toggleTimezone } = useTimezoneToggle(displayTimezone, setDisplayTimezone);

  // 检查是否首次访问
  useEffect(() => {
    const hasSeenNavTooltip = localStorage.getItem('hasSeenNavTooltip');
    if (!hasSeenNavTooltip) {
      // 延迟显示，让用户先看到界面
      const timer = setTimeout(() => {
        setShowNavTooltip(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCloseNavTooltip = () => {
    setShowNavTooltip(false);
    localStorage.setItem('hasSeenNavTooltip', 'true');
  };

  return (
    <>
      <div className="bg-black/20 backdrop-blur-xl text-white border-b border-white/5 relative z-50">
        <div className="max-w-7xl mx-auto px-4 py-2 md:py-4">
          {/* --- Desktop & Tablet Layout (Medium/High DPI) --- */}
          <div className="hidden sm:flex items-center justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2 flex-shrink-0">
              <span className="text-2xl md:text-3xl animate-bounce">🎊</span>
              <div className="flex flex-col">
                <span className="bg-gradient-to-r from-white via-white/80 to-white/60 bg-clip-text text-transparent">
                  一起云跨年!
                </span>
                {API_CONFIG.VERSION.isBeta && (
                  <span className="text-[10px] font-medium text-white/30 tracking-[0.2em] -mt-1 ml-1 uppercase">
                    {API_CONFIG.VERSION.label} {API_CONFIG.VERSION.description}
                  </span>
                )}
              </div>
            </h1>

            <div className="flex items-center gap-3 md:gap-4">
              {/* Navigation */}
              <nav className="flex items-center bg-white/5 rounded-xl p-1 border border-white/5">
                <button
                  onClick={() => onViewChange('main')}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${currentView === 'main'
                    ? 'bg-red-500 text-white shadow-lg'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                >
                  主页
                </button>
                <button
                  onClick={() => onViewChange('photo-wall')}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${currentView === 'photo-wall'
                    ? 'bg-red-500 text-white shadow-lg'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                >
                  时光墙
                </button>
              </nav>

              {/* Timezone Toggle */}
              <button
                onClick={toggleTimezone}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all border border-white/5 hover:border-white/20 active:scale-95 text-sm font-bold"
              >
                <Globe className="w-5 h-5 text-blue-400" />
                <span>{timezoneLabel}</span>
              </button>

              {/* Online Users */}
              <div
                onClick={() => setShowOnlineModal(true)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl border border-white/5 text-sm cursor-pointer transition-all group"
              >
                <Users className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
                <span className="font-bold">{onlineCount}</span>
                <span className="text-white/60 hidden md:inline">在线</span>
              </div>

              {/* Logout */}
              <button
                onClick={onLogout}
                className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 rounded-xl transition-all border border-red-500/20 text-red-100 active:scale-95 text-sm font-bold"
              >
                <LogOut className="w-4 h-4" />
                <span>退出</span>
              </button>
            </div>
          </div>

          {/* --- Mobile Layout (Low DPI) --- */}
          <div className="flex sm:hidden flex-col gap-2">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-black tracking-tighter flex items-center gap-1.5">
                <span className="text-xl animate-bounce">🎊</span>
                <span className="bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                  一起云跨年!
                </span>
                {API_CONFIG.VERSION.isBeta && (
                  <span className="text-[10px] text-white/30 border border-white/10 px-1 rounded-sm leading-none py-0.5">BETA</span>
                )}
              </h1>

              <div className="flex items-center gap-1.5">
                <div
                  onClick={() => setShowOnlineModal(true)}
                  className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/5 active:scale-95"
                >
                  <Users className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-xs font-bold">{onlineCount}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1.5 bg-red-500/10 text-red-200 rounded-lg border border-red-500/20 active:scale-95"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <nav className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/5 flex-1">
                <button
                  onClick={() => onViewChange('main')}
                  className={`flex-1 py-1 rounded-md text-[11px] font-bold transition-all ${currentView === 'main' ? 'bg-red-500 text-white shadow-md' : 'text-white/40'}`}
                >
                  主页
                </button>
                <button
                  onClick={() => onViewChange('photo-wall')}
                  className={`flex-1 py-1 rounded-md text-[11px] font-bold transition-all ${currentView === 'photo-wall' ? 'bg-red-500 text-white shadow-md' : 'text-white/40'}`}
                >
                  时光墙
                </button>
              </nav>

              <button
                onClick={toggleTimezone}
                className="flex items-center gap-1 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5 text-[10px] font-bold uppercase tracking-tighter shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-blue-400" />
                <span>{displayTimezone === 'local' ? '本地' : '北京'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Online Users Modal */}
      <OnlineUsersModal
        isOpen={showOnlineModal}
        onClose={() => setShowOnlineModal(false)}
        onlineUsers={onlineUsers}
        guestInfo={guestInfo}
      />
    </>
  );
};
