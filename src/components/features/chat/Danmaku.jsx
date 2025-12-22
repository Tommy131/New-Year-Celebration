import React from 'react';
import { Crown, Shield, Sparkles, Zap } from 'lucide-react';
import '../../../styles/Danmaku.css';

export const Danmaku = ({ danmakus, userRolesMap }) => {
  // 获取用户的实时权限
  const getUserRole = (dm) => {
    if (userRolesMap && dm.user_uuid && userRolesMap[dm.user_uuid]) {
      return userRolesMap[dm.user_uuid];
    }
    return dm.role || 'user';
  };

  return (
    <div className="fixed top-24 left-0 right-0 h-48 pointer-events-none z-30 overflow-hidden">
      {danmakus.map((dm, idx) => {
        const currentRole = getUserRole(dm);
        const isRoot = currentRole === 'root';
        const isAdmin = currentRole === 'admin' || currentRole === 'root';
        const isUser = !isAdmin;

        // 根据权限选择动画类型
        const animationClass = isRoot
          ? 'danmaku-move-premium'
          : isAdmin
            ? 'danmaku-move-vip'
            : 'danmaku-move-normal';

        return (
          <div
            key={dm.id}
            className={`absolute whitespace-nowrap flex items-center gap-2 ${animationClass}`}
            style={{
              top: `${(idx % 5) * 40}px`,
              animationDelay: `${idx * 0.1}s`
            }}
          >
            {/* Root 用户特效 */}
            {isRoot && (
              <div className="danmaku-root group">
                {/* 外发光容器 */}
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/0 via-yellow-400/30 to-yellow-400/0 blur-xl animate-pulse-glow" />

                {/* 主内容 */}
                <div className="relative flex items-center gap-2 px-5 py-2 rounded-full border-2 border-yellow-400/60 bg-gradient-to-r from-yellow-500/30 via-orange-500/30 to-yellow-500/30 backdrop-blur-md shadow-2xl">
                  {/* 皇冠图标 */}
                  <div className="relative">
                    <Crown className="w-5 h-5 text-yellow-300 animate-bounce-slow drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                    <Sparkles className="w-3 h-3 text-yellow-200 absolute -top-1 -right-1 animate-spin-slow" />
                  </div>

                  {/* ROOT 标签 */}
                  <span className="text-xs font-black bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent tracking-wider drop-shadow-lg">
                    PREMIUM
                  </span>

                  {/* 用户名 */}
                  <span className="text-2xl font-black bg-gradient-to-r from-yellow-200 via-yellow-100 to-yellow-200 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(251,191,36,0.6)] tracking-tight">
                    {dm.user}
                  </span>

                  {/* 分隔符 */}
                  <Zap className="w-4 h-4 text-yellow-300 animate-pulse" />

                  {/* 消息内容 */}
                  <span className="text-xl font-bold text-yellow-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                    {dm.text}
                  </span>
                </div>

                {/* 粒子效果 */}
                <div className="particle particle-1" />
                <div className="particle particle-2" />
                <div className="particle particle-3" />
              </div>
            )}

            {/* Admin 用户特效 */}
            {!isRoot && isAdmin && (
              <div className="danmaku-admin">
                {/* 外发光 */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-purple-400/20 to-blue-400/0 blur-lg" />

                {/* 主内容 */}
                <div className="relative flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-400/50 bg-gradient-to-r from-blue-500/25 via-purple-500/25 to-blue-500/25 backdrop-blur-sm shadow-xl">
                  {/* 盾牌图标 */}
                  <Shield className="w-4 h-4 text-blue-300 animate-pulse-slow drop-shadow-[0_0_4px_rgba(96,165,250,0.6)]" />

                  {/* STAFF 标签 */}
                  <span className="text-[10px] font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent tracking-wide">
                    STAFF
                  </span>

                  {/* 用户名 */}
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-200 to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
                    {dm.user}
                  </span>

                  {/* 分隔符 */}
                  <span className="text-blue-300">•</span>

                  {/* 消息内容 */}
                  <span className="text-lg font-semibold text-blue-50 drop-shadow-md">
                    {dm.text}
                  </span>
                </div>

                {/* 星星装饰 */}
                <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-blue-300 animate-ping opacity-75" />
              </div>
            )}

            {/* 普通用户特效 */}
            {isUser && (
              <div className="danmaku-user">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/30 backdrop-blur-sm border border-white/10 shadow-lg">
                  {/* 星星图标 */}
                  <Sparkles className="w-3 h-3" style={{ color: dm.color }} />

                  {/* 用户名 */}
                  <span
                    className="text-lg font-bold drop-shadow-lg"
                    style={{ color: dm.color }}
                  >
                    {dm.user}
                  </span>

                  {/* 分隔符 */}
                  <span className="text-white/50 text-sm">:</span>

                  {/* 消息内容 */}
                  <span className="text-base font-medium text-white drop-shadow-md">
                    {dm.text}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
