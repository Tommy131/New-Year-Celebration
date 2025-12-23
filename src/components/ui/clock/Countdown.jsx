import React from 'react';

export const Countdown = ({ countdown }) => {
  if (countdown === null) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none">
      <div className="text-center">
        <div className="text-9xl font-bold text-white drop-shadow-2xl animate-pulse">
          {countdown}
        </div>
        <div className="text-3xl text-white mt-4">
          {countdown === 0 ? '🎊 新年快乐！🎊' : '秒后进入 2026'}
        </div>
      </div>
    </div>
  );
};
