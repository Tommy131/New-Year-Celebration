import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, Heart, Star, Gift, Zap, Wand2, X } from 'lucide-react';
import { TIMELINE, FALLING_EMOJIS } from './effect/constants';
import { createParticles, createRings, createStars, createFirework } from './effect/generators';
import './WishEffect.css';

export const WishEffect = ({ onComplete }) => {
  const [particles, setParticles] = useState([]);
  const [rings, setRings] = useState([]);
  const [stars, setStars] = useState([]);
  const [fireworks, setFireworks] = useState([]);
  const [showGift, setShowGift] = useState(false);
  const [showText, setShowText] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);

  // Timer refs for cleanup
  const fireworkIntervalRef = useRef(null);
  const closeButtonTimerRef = useRef(null);
  const giftTimerRef = useRef(null);
  const textTimerRef = useRef(null);

  useEffect(() => {
    // Generate initial particles, rings, and stars
    setParticles(createParticles());
    setRings(createRings());
    setStars(createStars());

    // Timeline control
    giftTimerRef.current = setTimeout(() => {
      setShowGift(true);
    }, TIMELINE.GIFT_APPEAR);

    textTimerRef.current = setTimeout(() => {
      setShowText(true);
    }, TIMELINE.TEXT_APPEAR);

    closeButtonTimerRef.current = setTimeout(() => {
      setShowCloseButton(true);
    }, TIMELINE.CLOSE_BUTTON_SHOW);

    // Continuous firework generation
    fireworkIntervalRef.current = setInterval(() => {
      setFireworks(prev => {
        const updated = [...prev, createFirework()];
        return updated.slice(-TIMELINE.MAX_FIREWORKS);
      });
    }, TIMELINE.FIREWORK_INTERVAL);

    // Cleanup
    return () => {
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

  const handleClose = () => {
    if (fireworkIntervalRef.current) {
      clearInterval(fireworkIntervalRef.current);
      fireworkIntervalRef.current = null;
    }
    if (onComplete) {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-blue-500/20 animate-pulse-slow" />

      {/* Close button */}
      {showCloseButton && (
        <button
          onClick={handleClose}
          className="absolute top-8 right-8 z-[10000] group"
          aria-label="关闭特效"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white/10 backdrop-blur-md border-2 border-white/30 rounded-full p-3 hover:bg-white/20 hover:border-white/50 transition-all hover:scale-110 active:scale-95">
              <X className="w-8 h-8 text-white drop-shadow-lg" strokeWidth={3} />
            </div>
          </div>
          <div className="absolute top-full mt-2 right-0 bg-black/80 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            点击关闭特效
          </div>
        </button>
      )}

      {/* Rings */}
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

      {/* Particles */}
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

      {/* Stars */}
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

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-12">
        {/* Gift icon */}
        {showGift && (
          <div className="animate-gift-appear">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-80 h-80 bg-gradient-to-r from-pink-500/50 via-purple-500/50 to-blue-500/50 rounded-full blur-3xl animate-pulse-glow" />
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

              {/* Orbiting icons */}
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

              {/* Spinning decorations */}
              <div className="absolute inset-0 animate-spin-slow opacity-30">
                <div className="absolute top-0 left-1/2 w-3 h-3 bg-pink-400 rounded-full -translate-x-1/2" />
                <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-blue-400 rounded-full -translate-x-1/2" />
                <div className="absolute left-0 top-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-y-1/2" />
                <div className="absolute right-0 top-1/2 w-3 h-3 bg-purple-400 rounded-full -translate-y-1/2" />
              </div>
            </div>
          </div>
        )}

        {/* Text */}
        {showText && (
          <div className="animate-text-appear flex flex-col items-center justify-center text-center px-4 relative mt-10">
            <h2 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 mb-6 animate-gradient-x whitespace-nowrap">
              ✨ 愿望已送达 ✨
            </h2>
            <p className="text-3xl text-white font-medium animate-float drop-shadow-lg">
              愿你的梦想在新的一年成真！
            </p>

            {/* Falling emojis */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-full max-w-2xl">
              {FALLING_EMOJIS.map((emoji, i) => (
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

      {/* Fireworks */}
      {fireworks.map((firework) => (
        <div
          key={firework.id}
          className="absolute bottom-0"
          style={{
            left: `${firework.x}%`,
            animationDelay: `${firework.delay}ms`
          }}
        >
          <div className="firework-launch" style={{ '--firework-color': firework.color }}>
            <div className="firework-trail" />
          </div>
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

      {/* Edge glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent animate-slide-right" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-slide-left" />
        <div className="absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b from-transparent via-purple-500 to-transparent animate-slide-down" />
        <div className="absolute top-0 bottom-0 right-0 w-1 bg-gradient-to-b from-transparent via-yellow-500 to-transparent animate-slide-up" />
      </div>

      {/* Corner decorations */}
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
