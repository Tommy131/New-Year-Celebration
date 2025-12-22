import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, Heart, Star, Gift, Zap, Wand2, X } from 'lucide-react';

export const WishEffect = ({ onComplete }) => {
  const [particles, setParticles] = useState([]);
  const [rings, setRings] = useState([]);
  const [stars, setStars] = useState([]);
  const [fireworks, setFireworks] = useState([]);
  const [showGift, setSGift] = useState(false);
  const [showText, setShowText] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);

  // 使用 ref 来存储定时器，确保可以正确清理
  const fireworkIntervalRef = useRef(null);
  const closeButtonTimerRef = useRef(null);
  const giftTimerRef = useRef(null);
  const textTimerRef = useRef(null);

  useEffect(() => {
    // console.log('🎆 特效开始');

    // 生成粒子
    const particleArray = Array.from({ length: 150 }, (_, i) => ({
      id: i,
      angle: (Math.PI * 2 * i) / 150,
      speed: 2 + Math.random() * 4,
      size: 3 + Math.random() * 10,
      color: ['#ff6b9d', '#c44569', '#ffa502', '#ff6348', '#ee5a6f', '#f368e0', '#a29bfe', '#6c5ce7'][Math.floor(Math.random() * 8)],
      delay: Math.random() * 300
    }));

    // 生成光环
    const ringArray = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      delay: i * 80
    }));

    // 生成星星
    const starArray = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 8 + Math.random() * 16,
      delay: Math.random() * 1500,
      duration: 1 + Math.random() * 2
    }));

    setParticles(particleArray);
    setRings(ringArray);
    setStars(starArray);

    // 时间轴控制
    giftTimerRef.current = setTimeout(() => {
      // console.log('🎁 礼物出现');
      setSGift(true);
    }, 200);

    textTimerRef.current = setTimeout(() => {
      // console.log('✨ 文字出现');
      setShowText(true);
    }, 600);

    // 1.5秒后显示关闭按钮
    closeButtonTimerRef.current = setTimeout(() => {
      // console.log('❌ 显示关闭按钮');
      setShowCloseButton(true);
    }, 5000);

    // 持续生成烟花
    fireworkIntervalRef.current = setInterval(() => {
      const newFirework = {
        id: Date.now() + Math.random(),
        x: 10 + Math.random() * 80,
        color: ['#ff6b9d', '#c44569', '#ffa502', '#ff6348', '#ee5a6f', '#f368e0', '#a29bfe', '#6c5ce7'][Math.floor(Math.random() * 8)],
        delay: 0
      };

      setFireworks(prev => {
        const updated = [...prev, newFirework];
        // 限制烟花数量
        return updated.slice(-15);
      });
    }, 300);

    // 清理函数
    return () => {
      // console.log('🧹 清理特效组件');

      if (fireworkIntervalRef.current) {
        clearInterval(fireworkIntervalRef.current);
        fireworkIntervalRef.current = null;
      }

      if (closeButtonTimerRef.current) {
        clearTimeout(closeButtonTimerRef.current);
        closeButtonTimerRef.current = null;
      }

      if (giftTimerRef.current) {
        clearTimeout(giftTimerRef.current);
        giftTimerRef.current = null;
      }

      if (textTimerRef.current) {
        clearTimeout(textTimerRef.current);
        textTimerRef.current = null;
      }
    };
  }, []);

  // 手动关闭特效
  const handleClose = () => {
    // console.log('👆 用户点击关闭按钮');

    // 清理烟花定时器
    if (fireworkIntervalRef.current) {
      clearInterval(fireworkIntervalRef.current);
      fireworkIntervalRef.current = null;
    }

    // 调用完成回调
    if (onComplete) {
      // console.log('📞 调用 onComplete 回调');
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden">
      {/* 深色遮罩背景 */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* 渐变光效背景 */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-blue-500/20 animate-pulse-slow" />

      {showCloseButton && (
        <button
          onClick={handleClose}
          className="absolute top-8 right-8 z-[10000] group"
          aria-label="关闭特效"
        >
          <div className="relative">
            {/* 发光背景 */}
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-opacity" />

            {/* 按钮主体 */}
            <div className="relative bg-white/10 backdrop-blur-md border-2 border-white/30 rounded-full p-3 hover:bg-white/20 hover:border-white/50 transition-all hover:scale-110 active:scale-95">
              <X className="w-8 h-8 text-white drop-shadow-lg" strokeWidth={3} />
            </div>
          </div>

          {/* 提示文字 */}
          <div className="absolute top-full mt-2 right-0 bg-black/80 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            点击关闭特效
          </div>
        </button>
      )}

      {/* 光环扩散 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        {rings.map((ring) => (
          <div
            key={ring.id}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ animationDelay: `${ring.delay}ms` }}
          >
            <div className="wish-ring" />
          </div>
        ))}
      </div>

      {/* 粒子爆炸 */}
      <div className="absolute top-1/2 left-1/2">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute particle-container"
            style={{
              animationDelay: `${particle.delay}ms`,
              '--angle': `${particle.angle}rad`,
              '--speed': particle.speed
            }}
          >
            <div
              className="particle"
              style={{
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                backgroundColor: particle.color,
                boxShadow: `0 0 ${particle.size * 2}px ${particle.color}, 0 0 ${particle.size * 4}px ${particle.color}`
              }}
            />
          </div>
        ))}
      </div>

      {/* 闪烁星星 */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute animate-twinkle pointer-events-none"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            animationDelay: `${star.delay}ms`,
            animationDuration: `${star.duration}s`
          }}
        >
          <Star
            className="text-yellow-300"
            style={{
              width: `${star.size}px`,
              height: `${star.size}px`,
              filter: 'drop-shadow(0 0 10px rgba(253, 224, 71, 0.9))'
            }}
            fill="currentColor"
          />
        </div>
      ))}

      {/* 中心区域 */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-12">

        {/* 图标特效 */}
        {showGift && (
          <div className="animate-gift-appear">
            <div className="relative flex items-center justify-center">

              {/* 背景发光 */}
              <div className="absolute w-80 h-80 bg-gradient-to-r from-pink-500/50 via-purple-500/50 to-blue-500/50 rounded-full blur-3xl animate-pulse-glow" />

              {/* 主图标 */}
              <div className="relative z-10">
                <Gift
                  className="text-pink-400"
                  style={{
                    width: '140px',
                    height: '140px',
                    filter: 'drop-shadow(0 0 40px rgba(236, 72, 153, 1))'
                  }}
                  strokeWidth={1.5}
                />
              </div>

              {/* 环绕的小图标 */}
              <div className="absolute inset-0 animate-orbit">
                <Heart
                  className="absolute text-red-400 animate-bounce-slow"
                  style={{
                    width: '50px',
                    height: '50px',
                    top: '-60px',
                    left: '50%',
                    marginLeft: '-25px',
                    filter: 'drop-shadow(0 0 20px rgba(248, 113, 113, 0.8))'
                  }}
                  fill="currentColor"
                />
                <Sparkles
                  className="absolute text-yellow-400 animate-bounce-slow"
                  style={{
                    width: '50px',
                    height: '50px',
                    top: '50%',
                    right: '-60px',
                    marginTop: '-25px',
                    animationDelay: '0.2s',
                    filter: 'drop-shadow(0 0 20px rgba(253, 224, 71, 0.8))'
                  }}
                  fill="currentColor"
                />
                <Zap
                  className="absolute text-blue-400 animate-bounce-slow"
                  style={{
                    width: '50px',
                    height: '50px',
                    bottom: '-60px',
                    left: '50%',
                    marginLeft: '-25px',
                    animationDelay: '0.4s',
                    filter: 'drop-shadow(0 0 20px rgba(96, 165, 250, 0.8))'
                  }}
                  fill="currentColor"
                />
                <Wand2
                  className="absolute text-purple-400 animate-bounce-slow"
                  style={{
                    width: '50px',
                    height: '50px',
                    top: '50%',
                    left: '-60px',
                    marginTop: '-25px',
                    animationDelay: '0.6s',
                    filter: 'drop-shadow(0 0 20px rgba(192, 132, 252, 0.8))'
                  }}
                  fill="currentColor"
                />
              </div>

              {/* 旋转光环装饰 */}
              <div className="absolute inset-0 animate-spin-slow opacity-30">
                <div className="absolute top-0 left-1/2 w-3 h-3 bg-pink-400 rounded-full -translate-x-1/2" />
                <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-blue-400 rounded-full -translate-x-1/2" />
                <div className="absolute left-0 top-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-y-1/2" />
                <div className="absolute right-0 top-1/2 w-3 h-3 bg-purple-400 rounded-full -translate-y-1/2" />
              </div>
            </div>
          </div>
        )}

        {/* 祝福文字 */}
        {showText && (
          <div className="animate-text-appear flex flex-col items-center justify-center text-center px-4 relative mt-10">
            <h2 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 mb-6 animate-gradient-x whitespace-nowrap">
              ✨ 愿望已送达 ✨
            </h2>
            <p className="text-3xl text-white font-medium animate-float drop-shadow-lg">
              愿你的梦想在新的一年成真！
            </p>

            {/* 飘落的emoji */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-full max-w-2xl">
              {['🎉', '🎊', '🎁', '🌟', '💫', '✨', '🎈', '🎀', '🌈', '⭐'].map((emoji, i) => (
                <span
                  key={i}
                  className="absolute text-5xl animate-fall pointer-events-none"
                  style={{
                    left: `${i * 10}%`,
                    animationDelay: `${i * 0.15}s`,
                    animationDuration: `${2.5 + Math.random() * 0.5}s`
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 底部烟花 */}
      {fireworks.map((firework) => (
        <div
          key={firework.id}
          className="absolute bottom-0"
          style={{
            left: `${firework.x}%`,
            animationDelay: `${firework.delay}ms`
          }}
        >
          {/* 烟花发射 */}
          <div className="firework-launch" style={{ '--firework-color': firework.color }}>
            <div className="firework-trail" />
          </div>

          {/* 烟花爆炸 */}
          <div className="firework-explosion" style={{ '--explosion-color': firework.color }}>
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className="firework-spark"
                style={{
                  '--spark-angle': `${(360 / 12) * i}deg`,
                  '--spark-color': firework.color
                }}
              />
            ))}
          </div>
        </div>
      ))}

      {/* 边缘闪光 */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent animate-slide-right" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-slide-left" />
        <div className="absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b from-transparent via-purple-500 to-transparent animate-slide-down" />
        <div className="absolute top-0 bottom-0 right-0 w-1 bg-gradient-to-b from-transparent via-yellow-500 to-transparent animate-slide-up" />
      </div>

      {/* 角落装饰 */}
      <div className="absolute top-8 left-8 animate-spin-slow">
        <Sparkles className="w-12 h-12 text-yellow-400" fill="currentColor" />
      </div>
      <div className="absolute top-8 right-8 animate-spin-reverse">
        <Star className="w-12 h-12 text-pink-400" fill="currentColor" />
      </div>
      <div className="absolute bottom-8 left-8 animate-bounce-slow">
        <Heart className="w-12 h-12 text-red-400" fill="currentColor" />
      </div>
      <div className="absolute bottom-8 right-8 animate-pulse-fast">
        <Gift className="w-12 h-12 text-purple-400" />
      </div>
    </div>
  );
};
