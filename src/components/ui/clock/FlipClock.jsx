import React from 'react';
import { FlipDigit } from './FlipDigit';
import { getDaysToNewYear, getDaysToLunarNewYear } from '../../../utils/time';

export const FlipClock = ({ displayTime }) => {
  const hours = String(displayTime.getHours()).padStart(2, '0');
  const minutes = String(displayTime.getMinutes()).padStart(2, '0');
  const seconds = String(displayTime.getSeconds()).padStart(2, '0');
  const dateStr = displayTime.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const daysToNewYear = getDaysToNewYear(displayTime);
  const lunarInfo = getDaysToLunarNewYear(displayTime);

  return (
    <div className="flex-1 flex items-center justify-center px-2 sm:px-4 py-2 md:py-8">
      <div className="text-center w-full max-w-4xl">
        <div className="flex justify-center items-center gap-1.5 sm:gap-2 md:gap-4 mb-4 md:mb-8">
          <div className="flex gap-0.5 sm:gap-2">
            <FlipDigit value={hours[0]} />
            <FlipDigit value={hours[1]} />
          </div>
          <span className="text-4xl sm:text-5xl md:text-8xl font-black text-white/40 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] animate-pulse leading-none flex items-center justify-center -mt-2">:</span>
          <div className="flex gap-0.5 sm:gap-2">
            <FlipDigit value={minutes[0]} />
            <FlipDigit value={minutes[1]} />
          </div>
          <span className="text-4xl sm:text-5xl md:text-8xl font-black text-white/40 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] animate-pulse leading-none flex items-center justify-center -mt-2">:</span>
          <div className="flex gap-0.5 sm:gap-2">
            <FlipDigit value={seconds[0]} />
            <FlipDigit value={seconds[1]} />
          </div>
        </div>

        <div className="space-y-2 md:space-y-4">
          <div className="text-base sm:text-xl md:text-2xl text-white/40 font-medium tracking-[0.3em] uppercase">
            {dateStr}
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm sm:text-base md:text-lg">
            <div className="flex items-center gap-2 text-white/60">
              <span className="text-blue-400 font-black">距离 {displayTime.getFullYear() + 1} 跨年</span>
              <span className="bg-white/10 px-2 py-0.5 rounded font-mono text-white">{daysToNewYear}</span>
              <span className="text-xs">DAYS</span>
            </div>

            {lunarInfo && (
              <div className="flex items-center gap-2 text-white/60 md:border-l border-white/10 md:pl-8">
                <span className="text-red-400 font-black">距离农历新年</span>
                <span className="bg-white/10 px-2 py-0.5 rounded font-mono text-white">{lunarInfo.days}</span>
                <span className="text-xs">DAYS</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
