import React, { useState, useRef, useEffect } from 'react';
import { Heart, Sparkles, Lock } from 'lucide-react';
import { formatDateTime } from '../../../utils/time';
import { ROLES } from '../../../utils/constants';
import { getMessageUserStatus } from '../../../utils/userStatus';
import { getWishCardClass, cn } from '../../../utils/classNames';
import { RoleBadge, Button } from '../../ui/common';

export const WishWall = ({
  wishes,
  onSendWish,
  currentUser,
  displayTimezone,
  userRolesMap // 实时权限映射
}) => {
  const [wishInput, setWishInput] = useState('');
  const [hasWished, setHasWished] = useState(false);
  const wishesEndRef = useRef(null);

  useEffect(() => {
    if (currentUser && wishes.length > 0) {
      const userHasWished = wishes.some(wish => wish.user === currentUser);
      setHasWished(userHasWished);
    }
  }, [wishes, currentUser]);

  useEffect(() => {
    wishesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [wishes]);

  // 获取用户的实时角色
  const getUserData = (wish) => {
    return getMessageUserStatus(wish, userRolesMap);
  };

  const handleSend = () => {
    const success = onSendWish(wishInput);
    if (success) {
      setWishInput('');
      setHasWished(true);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSend();
    }
  };

  return (
    <div className="flex-1 bg-gradient-to-br from-pink-900/40 to-purple-900/40 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-pink-500/30 flex flex-col overflow-hidden" style={{ minHeight: '400px', maxHeight: '450px' }}>
      <div className="flex items-center gap-2 mb-3 text-lg font-bold text-white">
        <Heart className="w-5 h-5 text-pink-400 fill-pink-400" />
        新年祝福墙
        <span className="ml-auto text-xs font-normal text-pink-200/60">
          每人仅限一次 ✨
        </span>
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto mb-1 wish-scrollbar space-x-2 ${wishes.length > 0 ? 'space-y-4' : ''}`}>
        {wishes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/30">
            <Sparkles className="w-12 h-12 mb-2 opacity-20" />
            <p className="text-sm">星空下还没有愿望...</p>
          </div>
        ) : (
          wishes.map((wish, idx) => {
            // 使用工具函数获取实时状态
            const { role: currentRole, isMuted, isBanned } = getUserData(wish);
            const isRoot = currentRole === ROLES.ROOT;
            const isAdmin = currentRole === ROLES.ADMIN || currentRole === ROLES.ROOT;

            return (
              <div
                key={wish.id || idx}
                className={getWishCardClass({ role: currentRole, isMuted, isBanned })}
              >
                <div className="flex items-center gap-2 mb-1">
                  {/* 使用统一角色徽章 */}
                  {currentRole !== ROLES.USER && <RoleBadge role={currentRole} size="sm" />}

                  <span
                    className={`font-bold text-sm transition-all duration-300 ${isRoot
                      ? 'text-yellow-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                      : isAdmin
                        ? 'text-purple-200'
                        : 'text-pink-100'
                      }`}
                    style={{
                      color: isRoot
                        ? undefined
                        : isAdmin
                          ? '#FBBF24'
                          : wish.color
                    }}
                  >
                    {wish.user}
                  </span>

                  {wish.timezone && (
                    <span className="text-[10px] text-white/20 ml-auto font-mono whitespace-nowrap">
                      {wish.timezone}
                    </span>
                  )}
                </div>

                <p className={`text-white/90 text-sm leading-relaxed whitespace-pre-wrap break-words mt-2 ${isRoot ? 'font-medium text-yellow-50' : ''
                  }`}>
                  {wish.text}
                </p>

                {/* 装饰性星星 */}
                {isRoot && (
                  <div className="absolute top-2 right-2 text-yellow-400/30 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div className="absolute bottom-2 right-3 text-[9px] text-white/20 font-mono">
                  {formatDateTime(wish.time, displayTimezone)}
                </div>
              </div>
            );
          })
        )}
        <div ref={wishesEndRef} />
      </div>

      <div className="flex gap-2 mt-auto">
        <div className="flex-1 relative">
          <input
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={hasWished}
            placeholder={hasWished ? "您的愿望已升入星空 ✨" : "在此写下你的新年期许..."}
            className={`w-full px-4 py-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl focus:outline-none text-white placeholder-white/20 text-sm transition-all ${hasWished
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:border-pink-500/50 focus:border-pink-500/80'
              }`}
            maxLength={200}
          />
          {/* 字数统计 */}
          {!hasWished && wishInput && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-white/30">
              {wishInput.length}/200
            </div>
          )}
        </div>
        <Button
          onClick={handleSend}
          disabled={hasWished || !wishInput.trim()}
          variant={hasWished || !wishInput.trim() ? 'secondary' : 'primary'}
          className={cn(
            'px-5',
            !hasWished && wishInput.trim() && 'bg-gradient-to-r from-pink-500 to-rose-600'
          )}
        >
          {hasWished ? (
            <>
              <Lock className="w-4 h-4" />
              <span className="hidden sm:inline">已许愿</span>
            </>
          ) : (
            <>
              <Heart className="w-4 h-4" />
              <span>许愿</span>
            </>
          )}
        </Button>
      </div>

      {/* 提示信息 */}
      {!hasWished && (
        <div className="mt-2 text-xs text-white/50 text-center">
          Ctrl/Cmd + Enter 快捷发送 • 每人仅可许愿一次
        </div>
      )}
    </div>
  );
};
