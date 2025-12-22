import React, { useState, useRef, useEffect } from 'react';
import { Heart, Sparkles, Lock, ShieldCheck, Crown } from 'lucide-react';
import { formatDateTime } from '../utils/time';

export const WishWall = ({ wishes, onSendWish, currentUser, displayTimezone }) => {
  const [wishInput, setWishInput] = useState('');
  const [hasWished, setHasWished] = useState(false);
  const wishesEndRef = useRef(null);

  useEffect(() => {
    if (currentUser && wishes.length > 0) {
      const userHasWished = wishes.some(wish => wish.username === currentUser);
      setHasWished(userHasWished);
    }
  }, [wishes, currentUser]);

  useEffect(() => {
    wishesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [wishes]);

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
    <div className="flex-1 bg-gradient-to-br from-pink-900/40 to-purple-900/40 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-pink-500/30 flex flex-col" style={{ height: '400px' }}>
      <div className="flex items-center gap-2 mb-3 text-lg font-bold text-white">
        <Heart className="w-5 h-5 text-pink-400 fill-pink-400" />
        新年祝福墙
        <span className="ml-auto text-xs font-normal text-pink-200/60">
          每人仅限一次 ✨
        </span>
      </div>

      <div className={`flex-1 overflow-y-auto mb-3 chat-scrollbar space-x-2 ${wishes.length > 0 ? 'space-y-2' : ''}`}>
        {wishes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/30">
            <Sparkles className="w-12 h-12 mb-2 opacity-20" />
            <p className="text-sm">星空下还没有愿望...</p>
          </div>
        ) : (
          wishes.map((wish, idx) => {
            const isRoot = wish.role === 'root';
            const isMsgAdmin = wish.role === 'admin' || wish.role === 'root';

            return (
              <div key={wish.id || idx} className={`backdrop-blur-md rounded-2xl p-3 shadow-xl border relative transition-all duration-300 ${isRoot
                ? 'bg-gradient-to-r from-yellow-500/20 via-pink-500/20 to-orange-500/20 border-yellow-400/50 ring-1 ring-yellow-400/20'
                : 'bg-white/10 border-white/10'
                }`}>
                <div className="flex items-center gap-2 mb-2">
                  {isRoot ? (
                    <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-400 to-orange-500 px-2 py-0.5 rounded-full shadow-lg">
                      <Crown className="w-2.5 h-2.5 text-white" />
                      <span className="text-[9px] text-white font-black tracking-tighter">PREMIUM</span>
                    </div>
                  ) : isMsgAdmin ? (
                    <div className="flex items-center gap-1 bg-purple-500/80 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-2.5 h-2.5 text-white" />
                      <span className="text-[9px] text-white font-bold tracking-tight">STAFF</span>
                    </div>
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                  )}

                  <span className={`font-bold text-sm ${isRoot ? 'text-yellow-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]' : 'text-pink-100'}`} style={{ color: isRoot ? undefined : isMsgAdmin ? '#FBBF24' : wish.color }}>
                    {wish.user}
                  </span>

                  {wish.timezone && (
                    <span className="text-[10px] text-white/20 ml-auto font-mono">{wish.timezone}</span>
                  )}
                </div>
                <p className={`text-white/90 text-sm leading-relaxed whitespace-pre-wrap break-words ${isRoot ? 'font-medium' : ''}`}>{wish.text}</p>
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
            className={`w-full px-4 py-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl focus:outline-none text-white placeholder-white/20 text-sm transition-all ${hasWished ? 'opacity-50 cursor-not-allowed' : 'hover:border-pink-500/50 focus:border-pink-500/80'
              }`}
            maxLength={200}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={hasWished || !wishInput.trim()}
          className={`px-5 rounded-xl transition-all duration-300 text-sm font-bold flex items-center gap-2 shadow-2xl ${hasWished
            ? 'bg-white/5 text-white/20 cursor-not-allowed overflow-hidden'
            : 'bg-gradient-to-r from-pink-500 to-rose-600 text-white hover:brightness-110 active:scale-95'
            }`}
        >
          {hasWished ? <Lock className="w-4 h-4" /> : '许愿'}
        </button>
      </div>
      {/* 提示信息 */}
      {!hasWished && (
        <div className="mt-2 text-xs text-white/50 text-center">
          Ctrl/Cmd + Enter 快捷发送
        </div>
      )}
    </div>
  );
};
