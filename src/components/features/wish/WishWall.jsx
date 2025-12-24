import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { canUserWish } from './hooks/wishRules';
import WishCard from './wall/WishCard';
import WishInput from './wall/WishInput';

export const WishWall = ({
  wishes,
  onSendWish,
  currentUser,
  displayTimezone,
  userRolesMap
}) => {
  const [wishInput, setWishInput] = useState('');
  const wishesEndRef = useRef(null);

  // Check if user has already wished using business rule
  const hasWished = useMemo(() =>
    !canUserWish({ wishes, currentUser }),
    [wishes, currentUser]
  );

  // Auto-scroll to bottom
  useEffect(() => {
    wishesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [wishes]);

  const handleSend = useCallback(() => {
    const success = onSendWish(wishInput);
    if (success) {
      setWishInput('');
    }
  }, [wishInput, onSendWish]);

  return (
    <div className="flex-1 bg-gradient-to-br from-pink-900/40 to-purple-900/40 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-2xl p-2 sm:p-4 border border-pink-500/30 flex flex-col overflow-hidden" style={{ minHeight: '250px', maxHeight: '350px' }}>
      {/* Header */}
      <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 text-base sm:text-lg font-bold text-white">
        <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-pink-400 fill-pink-400" />
        <span className="hidden sm:inline">新年祝福墙</span>
        <span className="sm:hidden">祝福</span>
        <span className="ml-auto text-[10px] sm:text-xs font-normal text-pink-200/60">
          每人仅限一次 ✨
        </span>
      </div>

      {/* Wish List */}
      <div className={`flex-1 min-h-0 overflow-y-auto mb-1 wish-scrollbar space-x-2 ${wishes.length > 0 ? 'space-y-4' : ''}`}>
        {wishes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/30">
            <Sparkles className="w-12 h-12 mb-2 opacity-20" />
            <p className="text-sm">星空下还没有愿望...</p>
          </div>
        ) : (
          wishes.map((wish, idx) => (
            <WishCard
              key={wish.id || idx}
              wish={wish}
              userRolesMap={userRolesMap}
              displayTimezone={displayTimezone}
            />
          ))
        )}
        <div ref={wishesEndRef} />
      </div>

      {/* Input */}
      <WishInput
        wishInput={wishInput}
        setWishInput={setWishInput}
        onSend={handleSend}
        hasWished={hasWished}
      />
    </div>
  );
};
