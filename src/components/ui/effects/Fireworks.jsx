import React, { useRef, useEffect } from 'react';
import { useSound } from '../../../hooks/useSound';

/**
 * 核心烟花引擎 - 增强版
 * 模拟真实的重力、阻力、风力以及化学焰火的发光特性
 */

class Particle {
  constructor(x, y, hue) {
    this.x = x;
    this.y = y;
    // 轨迹存储，用于渲染拖尾
    this.coords = [];
    this.coordCount = 5;
    while (this.coordCount--) this.coords.push([this.x, this.y]);

    // 物理属性
    this.angle = Math.random() * Math.PI * 2;
    this.speed = Math.random() * 10 + 2;
    this.friction = 0.95;
    this.gravity = 1.2;

    // 视觉属性
    this.hue = hue + (Math.random() * 40 - 20); // 颜色轻微偏移
    this.brightness = Math.random() * 50 + 50;
    this.alpha = 1;
    this.decay = Math.random() * 0.015 + 0.015;
    this.twinkle = Math.random() > 0.8; // 部分粒子会闪烁
  }

  update(index, particles) {
    this.coords.pop();
    this.coords.unshift([this.x, this.y]);

    this.speed *= this.friction;
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed + this.gravity;
    this.alpha -= this.decay;

    if (this.alpha <= this.decay) {
      particles.splice(index, 1);
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(this.coords[this.coords.length - 1][0], this.coords[this.coords.length - 1][1]);
    ctx.lineTo(this.x, this.y);

    // 如果是闪烁粒子，增加亮度跳变
    const b = this.twinkle ? (Math.random() > 0.5 ? 100 : this.brightness) : this.brightness;
    ctx.strokeStyle = `hsla(${this.hue}, 100%, ${b}%, ${this.alpha})`;
    ctx.lineWidth = 1 + Math.random();
    ctx.stroke();
  }
}

class Rocket {
  constructor(canvasWidth, canvasHeight) {
    this.x = Math.random() * canvasWidth;
    this.y = canvasHeight;
    this.targetX = Math.random() * canvasWidth;
    this.targetY = Math.random() * (canvasHeight / 2);
    this.distanceToTarget = Math.sqrt((this.targetX - this.x) ** 2 + (this.targetY - this.y) ** 2);
    this.distanceTraveled = 0;

    this.coords = [];
    this.coordCount = 3;
    while (this.coordCount--) this.coords.push([this.x, this.y]);

    this.angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
    this.speed = 2;
    this.acceleration = 1.05;
    this.hue = Math.random() * 360;
  }

  update(index, rockets, createParticles) {
    this.coords.pop();
    this.coords.unshift([this.x, this.y]);

    this.speed *= this.acceleration;
    const vx = Math.cos(this.angle) * this.speed;
    const vy = Math.sin(this.angle) * this.speed;
    this.distanceTraveled = Math.sqrt((this.x - this.coords[0][0]) ** 2 + (this.y - this.coords[0][1]) ** 2);

    const dist = Math.sqrt((this.x - this.targetX) ** 2 + (this.y - this.targetY) ** 2);
    if (dist < 10 || this.y < this.targetY) {
      createParticles(this.targetX, this.targetY, this.hue);
      rockets.splice(index, 1);
    } else {
      this.x += vx;
      this.y += vy;
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(this.coords[this.coords.length - 1][0], this.coords[this.coords.length - 1][1]);
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle = `hsla(${this.hue}, 100%, 50%, 0.8)`;
    ctx.stroke();
  }
}

export const Fireworks = ({ showFireworks }) => {
  const canvasRef = useRef(null);
  const { playFireworks } = useSound();

  useEffect(() => {
    if (!showFireworks || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    const rockets = [];
    const particles = [];

    const createParticles = (x, y, hue) => {
      // 随机决定爆炸模式
      const pattern = Math.random();
      let count = 80 + Math.floor(Math.random() * 50);

      playFireworks({ volume: 0.3 + Math.random() * 0.4 });

      if (pattern > 0.8) {
        // 双层圆环模式
        for (let i = 0; i < count; i++) {
          const p = new Particle(x, y, hue);
          if (i % 2 === 0) p.speed *= 0.5; // 内圈
          particles.push(p);
        }
      } else if (pattern > 0.6) {
        // 喷薄模式 (向上方散射)
        for (let i = 0; i < count; i++) {
          const p = new Particle(x, y, hue);
          p.angle = -Math.PI / 2 + (Math.random() * 1.5 - 0.75);
          p.speed = Math.random() * 15 + 5;
          particles.push(p);
        }
      } else {
        // 经典球星爆炸
        while (count--) particles.push(new Particle(x, y, hue));
      }
    };

    const loop = () => {
      // 拖尾残留效果：使用 destination-out 实现半透明覆盖，产生光晕感
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // 调小 alpha 值会产生更长的拖尾
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter'; // 叠加模式让烟火中心更亮

      let i = rockets.length;
      while (i--) {
        rockets[i].draw(ctx);
        rockets[i].update(i, rockets, createParticles);
      }

      let j = particles.length;
      while (j--) {
        particles[j].draw(ctx);
        particles[j].update(j, particles);
      }

      // 控制自动发射频率
      if (Math.random() < 0.04) {
        rockets.push(new Rocket(canvas.width, canvas.height));
      }

      animationId = requestAnimationFrame(loop);
    };

    let animationId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', setCanvasSize);
    };
  }, [showFireworks]);

  if (!showFireworks) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 mix-blend-screen"
      style={{ filter: 'blur(0.5px) contrast(1.2)' }} // 增加轻微模糊和对比度，模拟真实感
    />
  );
};

