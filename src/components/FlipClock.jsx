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
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="flex justify-center items-center gap-2 md:gap-3 mb-4">
          <FlipDigit value={hours[0]} />
          <FlipDigit value={hours[1]} />
          <span className="text-5xl md:text-7xl font-bold text-white animate-pulse mx-1">:</span>
          <FlipDigit value={minutes[0]} />
          <FlipDigit value={minutes[1]} />
          <span className="text-5xl md:text-7xl font-bold text-white animate-pulse mx-1">:</span>
          <FlipDigit value={seconds[0]} />
          <FlipDigit value={seconds[1]} />
        </div>
        <div className="text-xl md:text-2xl text-white/90 font-semibold">
          {dateStr}
        </div>
      </div>
    </div>
  );
};
