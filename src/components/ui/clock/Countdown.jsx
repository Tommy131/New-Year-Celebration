import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export const Countdown = ({ countdown }) => {
  const [particles, setParticles] = useState([]);
  const [scale, setScale] = useState(1);

  // 生成粒子效果
  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const newParticles = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1 + Math.random() * 2,
        size: 2 + Math.random() * 4
      }));
      setParticles(newParticles);
    }
  }, [countdown]);

  // 数字缩放动画
  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      setScale(1.2);
      const timer = setTimeout(() => setScale(1), 100);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  if (countdown === null) return null;

  const isZero = countdown === 0;
  const isCritical = countdown <= 10 && countdown > 0;

  return (
    <div className="flex-1 flex items-center justify-center px-2 sm:px-4 py-4 md:py-8 relative overflow-hidden">
      {/* 背景粒子效果 */}
      {!isZero && particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-white/30 animate-float-up"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}

      {/* 主倒计时内容 */}
      <div className="text-center w-full max-w-4xl relative z-10">
        {isZero ? (
          // 新年快乐特效 - 简洁版
          <div className="animate-in zoom-in duration-500">
            <div className="relative flex flex-col items-center justify-center min-h-[400px] px-4">
              {/* 背景发光环 */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-80 h-80 md:w-96 md:h-96 rounded-full bg-gradient-to-r from-yellow-400/20 via-red-500/20 to-pink-500/20 blur-3xl animate-pulse" />
              </div>

              {/* 主要内容 */}
              <div className="relative text-center space-y-6">
                {/* 年份 */}
                <div className="text-6xl md:text-8xl font-black text-yellow-400 animate-bounce-slow drop-shadow-[0_0_30px_rgba(251,191,36,0.6)]">
                  {new Date().getFullYear() + 1}
                </div>

                {/* 新年快乐 */}
                <div className="text-5xl md:text-7xl font-black bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 bg-clip-text text-transparent animate-pulse-slow">
                  🎊 新年快乐 🎊
                </div>

                {/* 英文 */}
                <div className="text-3xl md:text-5xl font-bold text-white/90">
                  HAPPY NEW YEAR
                </div>

                {/* 装饰图标 */}
                <div className="flex justify-center gap-8 mt-8">
                  <div className="text-4xl animate-bounce-slow">🎆</div>
                  <div className="text-4xl animate-bounce-slow" style={{ animationDelay: '0.2s' }}>✨</div>
                  <div className="text-4xl animate-bounce-slow" style={{ animationDelay: '0.4s' }}>🎉</div>
                </div>


              </div>
            </div>
          </div>
        ) : (
          // 倒计时数字
          <div className="relative">
            {/* 外圈发光环 */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className={`w-48 h-48 sm:w-64 sm:h-64 md:w-96 md:h-96 rounded-full transition-all duration-300 ${isCritical
                  ? 'bg-gradient-to-r from-red-500/30 via-orange-500/30 to-yellow-500/30 blur-3xl animate-pulse'
                  : 'bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-2xl'
                  }`}
              />
            </div>

            {/* 中圈脉冲环 */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`w-32 h-32 sm:w-48 sm:h-48 md:w-72 md:h-72 rounded-full border-4 ${isCritical ? 'border-red-400/50' : 'border-white/30'
                } animate-ping`} />
            </div>

            {/* 倒计时数字 */}
            <div className="relative flex flex-col items-center justify-center min-h-[300px] md:min-h-[400px]">
              <div
                className="transition-transform duration-100"
                style={{ transform: `scale(${scale})` }}
              >
                <div className={`text-[120px] sm:text-[180px] md:text-[240px] font-black leading-none ${isCritical
                  ? 'bg-gradient-to-br from-red-400 via-orange-400 to-yellow-400'
                  : 'bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400'
                  } bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,255,255,0.5)] animate-pulse-slow`}>
                  {countdown}
                </div>
              </div>

              {/* 倒计时文字 */}
              <div className="mt-4 md:mt-8">
                <div className={`text-xl sm:text-3xl md:text-5xl font-bold ${isCritical ? 'text-red-300' : 'text-white/90'
                  } tracking-wider uppercase animate-pulse drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]`}>
                  {isCritical ? '⚡ 即将跨年 ⚡' : '距离新年还有'}
                </div>
                <div className="text-lg sm:text-2xl md:text-4xl font-medium text-white/70 mt-2 tracking-widest">
                  {countdown === 1 ? 'ONE SECOND' : `${countdown} SECONDS`}
                </div>
              </div>

              {/* 底部装饰 */}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex gap-2 opacity-50">
                {Array.from({ length: Math.min(countdown, 20) }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-8 md:h-12 rounded-full ${isCritical ? 'bg-red-400' : 'bg-blue-400'
                      } animate-pulse`}
                    style={{ animationDelay: `${i * 0.05}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 顶部装饰线 */}
      {!isZero && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-pulse" />
      )}

      {/* 底部装饰线 */}
      {!isZero && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-pulse" />
      )}
    </div>
  );
};
