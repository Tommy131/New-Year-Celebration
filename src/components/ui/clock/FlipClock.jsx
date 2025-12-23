import React from 'react';
import { FlipDigit } from './FlipDigit';

export const FlipClock = ({ displayTime }) => {
  const hours = String(displayTime.getHours()).padStart(2, '0');
  const minutes = String(displayTime.getMinutes()).padStart(2, '0');
  const seconds = String(displayTime.getSeconds()).padStart(2, '0');
  const dateStr = displayTime.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="flex-1 flex items-center justify-center px-2 sm:px-4 py-2 md:py-8">
      <div className="text-center w-full max-w-4xl">
        <div className="flex justify-center items-center gap-1 sm:gap-2 md:gap-4 mb-4 md:mb-8">
          <div className="flex gap-1 sm:gap-2">
            <FlipDigit value={hours[0]} />
            <FlipDigit value={hours[1]} />
          </div>
          <span className="text-3xl sm:text-5xl md:text-8xl font-black text-white/40 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] animate-pulse">:</span>
          <div className="flex gap-1 sm:gap-2">
            <FlipDigit value={minutes[0]} />
            <FlipDigit value={minutes[1]} />
          </div>
          <span className="text-3xl sm:text-5xl md:text-8xl font-black text-white/40 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] animate-pulse">:</span>
          <div className="flex gap-1 sm:gap-2">
            <FlipDigit value={seconds[0]} />
            <FlipDigit value={seconds[1]} />
          </div>
        </div>
        <div className="text-base sm:text-xl md:text-3xl text-white/60 font-black tracking-[0.2em] uppercase">
          {dateStr}
        </div>
      </div>
    </div>
  );
};
