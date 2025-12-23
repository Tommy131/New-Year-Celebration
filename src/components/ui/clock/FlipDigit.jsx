import React, { useState, useEffect } from 'react';

export const FlipDigit = ({ value }) => {
  const [currentValue, setCurrentValue] = useState(value);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (value !== currentValue) {
      const raf = requestAnimationFrame(() => setIsFlipping(true));
      const timeoutId = setTimeout(() => {
        setCurrentValue(value);
        setIsFlipping(false);
      }, 300);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timeoutId);
      };
    }
  }, [value, currentValue]);

  return (
    <div className="relative w-11 h-16 sm:w-16 sm:h-24 md:w-24 md:h-36 perspective">
      <div className={`flip-card ${isFlipping ? 'flipping' : ''}`}>
        <div className="flip-card-front">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900 rounded-md sm:rounded-lg shadow-2xl flex items-center justify-center border border-white/5">
            <span className="text-3xl sm:text-4xl md:text-6xl font-black text-white">{currentValue}</span>
          </div>
          <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-black/60"></div>
        </div>
        <div className="flip-card-back">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900 rounded-md sm:rounded-lg shadow-2xl flex items-center justify-center border border-white/5">
            <span className="text-3xl sm:text-4xl md:text-6xl font-black text-white">{value}</span>
          </div>
          <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-black/60"></div>
        </div>
      </div>
    </div>
  );
};
