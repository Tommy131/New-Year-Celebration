import React from 'react';
import { Users, Globe, LogOut } from 'lucide-react';

export const Header = ({ displayTimezone, setDisplayTimezone, onlineCount, onLogout }) => {
  return (
    <div className="bg-black/30 backdrop-blur-md text-white p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-bold">🎊 全球跨年庆典</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setDisplayTimezone(prev => prev === 'local' ? 'beijing' : 'local')}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition"
          >
            <Globe className="w-5 h-5" />
            <span>{displayTimezone === 'local' ? '本地时区' : '北京时区'}</span>
          </button>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            <span>{onlineCount} 人在线</span>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 px-4 py-2 rounded-lg transition border border-red-500/30"
          >
            <LogOut className="w-4 h-4" />
            <span>退出</span>
          </button>
        </div>
      </div>
    </div>
  );
};
