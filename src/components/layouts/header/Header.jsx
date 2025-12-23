import React, { useState, useEffect } from 'react';
import { Users, Globe, LogOut } from 'lucide-react';
import { useTimezoneToggle } from './useTimezoneToggle';
import { OnlineUsersModal } from './OnlineUsersModal';
import { FloatingTooltip } from '../../ui/common/FloatingTooltip';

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
      <div className="bg-black/30 backdrop-blur-md text-white p-3 md:p-4 border-b border-white/10 relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <h1 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
            <span className="text-2xl md:text-3xl animate-bounce">🎊</span>
            <span className="bg-gradient-to-r from-white via-white/80 to-white/60 bg-clip-text text-transparent">一起云跨年!</span>
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
            {/* Navigation */}
            <nav className="flex items-center bg-white/5 rounded-xl p-1 border border-white/5 relative">
              <button
                onClick={() => onViewChange('main')}
                className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${currentView === 'main'
                  ? 'bg-red-500 text-white shadow-lg'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
              >
                主页
              </button>
              <button
                onClick={() => onViewChange('photo-wall')}
                className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${currentView === 'photo-wall'
                  ? 'bg-red-500 text-white shadow-lg'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
              >
                时光墙
              </button>

              {/* 首次访问提示 */}
              {showNavTooltip && (
                <FloatingTooltip
                  message="💡 点击这里可以切换主页和时光墙哦！"
                  onClose={handleCloseNavTooltip}
                  position="bottom"
                  className="top-full mt-2 left-1/2 -translate-x-1/2"
                />
              )}
            </nav>

            {/* Timezone Toggle */}
            <button
              onClick={toggleTimezone}
              className="flex items-center gap-1.5 md:gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 md:px-4 md:py-2 rounded-xl transition-all border border-white/5 hover:border-white/20 active:scale-95 text-xs md:text-sm font-medium"
            >
              <Globe className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
              <span>{timezoneLabel}</span>
            </button>

            {/* Online Users */}
            <div
              onClick={() => setShowOnlineModal(true)}
              className="flex items-center gap-1.5 md:gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-xl border border-white/5 text-xs md:text-sm cursor-pointer transition-all group"
            >
              <Users className="w-4 h-4 md:w-5 md:h-5 text-green-400 group-hover:scale-110 transition-transform" />
              <span className="font-bold">{onlineCount}</span>
              <span className="text-white/60">在线</span>
            </div>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 md:gap-2 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 md:px-4 md:py-2 rounded-xl transition-all border border-red-500/20 hover:border-red-500/40 text-red-100 active:scale-95 text-xs md:text-sm font-medium"
            >
              <LogOut className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>退出</span>
            </button>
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
