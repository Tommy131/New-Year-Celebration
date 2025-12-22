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
    <div className="relative w-16 h-24 md:w-24 md:h-36 perspective">
      <div className={`flip-card ${isFlipping ? 'flipping' : ''}`}>
        <div className="flip-card-front">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg shadow-2xl flex items-center justify-center">
            <span className="text-4xl md:text-6xl font-bold text-white">{currentValue}</span>
          </div>
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-black/40"></div>
        </div>
        <div className="flip-card-back">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg shadow-2xl flex items-center justify-center">
            <span className="text-4xl md:text-6xl font-bold text-white">{value}</span>
          </div>
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-black/40"></div>
        </div>
      </div>
    </div>
  );
};
