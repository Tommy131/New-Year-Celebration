import React from 'react';
import { Users, Globe, LogOut, Shield, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Modal } from './Modal';

export const Header = ({ displayTimezone, setDisplayTimezone, onlineCount, onlineUsers = [], onLogout, userRole }) => {
  const [showOnlineModal, setShowOnlineModal] = React.useState(false);

  return (
    <>
      <div className="bg-black/30 backdrop-blur-md text-white p-3 md:p-4 border-b border-white/10 relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <h1 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
            <span className="text-2xl md:text-3xl animate-bounce">🎊</span>
            <span className="bg-gradient-to-r from-white via-white/80 to-white/60 bg-clip-text text-transparent">全球跨年庆典</span>
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
            <button
              onClick={() => setDisplayTimezone(prev => prev === 'local' ? 'beijing' : 'local')}
              className="flex items-center gap-1.5 md:gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 md:px-4 md:py-2 rounded-xl transition-all border border-white/5 hover:border-white/20 active:scale-95 text-xs md:text-sm font-medium"
            >
              <Globe className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
              <span>{displayTimezone === 'local' ? '本地时区' : '北京时区'}</span>
            </button>

            <div
              onClick={() => setShowOnlineModal(true)}
              className="flex items-center gap-1.5 md:gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-xl border border-white/5 text-xs md:text-sm cursor-pointer transition-all group"
            >
              <Users className="w-4 h-4 md:w-5 md:h-5 text-green-400 group-hover:scale-110 transition-transform" />
              <span className="font-bold">{onlineCount}</span>
              <span className="text-white/60">在线</span>
            </div>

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

      <Modal
        isOpen={showOnlineModal}
        onClose={() => setShowOnlineModal(false)}
        title="当前在线用户"
      >
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar pr-2 mt-2">
          <div className="grid gap-2">
            {onlineUsers.length === 0 ? (
              <div className="text-center py-8 text-white/30 italic">暂无在线用户数据</div>
            ) : (
              onlineUsers.map((user, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <UserIcon className="w-4 h-4 text-white/40" />
                    <span className="font-bold text-white">{user.username}</span>
                    {user.role === 'root' && (
                      <div className="flex items-center gap-1 bg-yellow-500/20 px-1.5 py-0.5 rounded border border-yellow-500/30">
                        <ShieldCheck className="w-3 h-3 text-yellow-500" />
                        <span className="text-[9px] text-yellow-500 font-bold uppercase">Root</span>
                      </div>
                    )}
                    {user.role === 'admin' && (
                      <div className="flex items-center gap-1 bg-blue-500/20 px-1.5 py-0.5 rounded border border-blue-500/30">
                        <Shield className="w-3 h-3 text-blue-400" />
                        <span className="text-[9px] text-blue-400 font-bold uppercase">Admin</span>
                      </div>
                    )}
                    {(user.role === 'user' || !user.role) && (
                      <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                        <UserIcon className="w-3 h-3 text-white/40" />
                        <span className="text-[9px] text-white/40 font-bold uppercase">User</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    {user.ip && (
                      <span className="text-[10px] font-mono text-white/40 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                        IP: {user.ip}
                      </span>
                    )}
                    {user.email && (
                      <span className="text-[10px] font-mono text-white/30 truncate max-w-[120px]">
                        {user.email}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};
