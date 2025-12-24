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
          <span className="text-4xl sm:text-5xl md:text-8xl font-black text-white/60 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] animate-pulse leading-none flex items-center justify-center -mt-2">:</span>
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
          <div className="text-base sm:text-xl md:text-2xl text-white/70 font-medium tracking-[0.3em] uppercase drop-shadow-md">
            {dateStr}
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm sm:text-base md:text-lg">
            {/* 跨年倒计时 */}
            <div className="flex items-center gap-3 bg-black/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 shadow-xl transition-all hover:bg-black/30 group">
              <span className="text-blue-300 font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] group-hover:text-blue-200 transition-colors">
                距离 {displayTime.getFullYear() + 1} 跨年
              </span>
              <span className="bg-blue-500/20 px-3 py-1 rounded-lg font-mono text-white font-bold border border-blue-400/30 shadow-inner">
                {daysToNewYear}
              </span>
              <span className="text-xs font-bold text-white/80 tracking-tighter">DAYS</span>
            </div>

            {/* 农历新年倒计时 */}
            {lunarInfo && (
              <div className="flex items-center gap-3 bg-black/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 shadow-xl transition-all hover:bg-black/30 group">
                <span className="text-red-300 font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] group-hover:text-red-200 transition-colors">
                  距离农历新年
                </span>
                <span className="bg-red-500/20 px-3 py-1 rounded-lg font-mono text-white font-bold border border-red-400/30 shadow-inner">
                  {lunarInfo.days}
                </span>
                <span className="text-xs font-bold text-white/80 tracking-tighter">DAYS</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
