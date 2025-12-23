import { useState, useEffect, useRef } from 'react';
import { getBeijingTime } from '../utils/time';
import { useSound } from './useSound';
import { musicPlayerController } from '../services/musicPlayerController';

export const useTime = () => {
  const [localTime, setLocalTime] = useState(new Date());
  const [beijingTime, setBeijingTime] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState('local');
  const [countdown, setCountdown] = useState(null);
  const [countdownTimestamp, setCountdownTimestamp] = useState(0); // 用于强制重新渲染
  const [showFireworks, setShowFireworks] = useState(false);
  const [showNewYearEffect, setShowNewYearEffect] = useState(false);
  const [isManualFireworks, setIsManualFireworks] = useState(false);

  // 测试模式相关状态
  const [testMode, setTestMode] = useState(false);
  const [testTime, setTestTime] = useState({ hour: 10, minute: 0, month: 11, date: 31 });
  const [currentPreset, setCurrentPreset] = useState('morning');
  const testStartTime = useRef(null); // 记录测试开始的时间戳
  const prevCountdownRef = useRef(null); // 追踪上一次的倒计时值，避免重复设置相同值
  const countdownAudioRef = useRef(null);

  const { playHeartbeat, playCountdown, soundManager } = useSound();


  useEffect(() => {
    // 🔧 提高检测频率至 100ms，确保感知不到卡顿或跳秒
    const timer = setInterval(() => {
      const now = new Date();
      let activeDate = now;

      if (testMode) {
        // 🔧 修复: 使用时间戳差值来计算经过的秒数
        if (!testStartTime.current) {
          testStartTime.current = now.getTime();
        }

        // 计算从测试开始到现在经过的秒数
        const elapsedSeconds = Math.floor((now.getTime() - testStartTime.current) / 1000);

        // 基于测试时间和经过的秒数计算当前时间
        activeDate = new Date(now);
        activeDate.setMonth(testTime.month);
        activeDate.setDate(testTime.date);
        activeDate.setHours(testTime.hour);
        activeDate.setMinutes(testTime.minute);
        activeDate.setSeconds(0);

        // 添加经过的秒数（Date对象会自动处理进位）
        activeDate.setSeconds(activeDate.getSeconds() + elapsedSeconds);
      } else {
        // 非测试模式时重置开始时间
        testStartTime.current = null;
      }

      setLocalTime(activeDate);
      const bjTime = getBeijingTime(activeDate);
      // 只有秒数变化时才更新北京时间 state，减少不必要的重绘
      if (activeDate.getSeconds() !== localTime.getSeconds()) {
        setBeijingTime(bjTime);
      }

      // 🎯 根据用户选择的显示时区来触发新年特效
      // 如果用户选择本地时间，则使用本地时间触发
      // 如果用户选择北京时间，则使用北京时间触发
      const effectTime = displayTimezone === 'local' ? activeDate : bjTime;

      const effectMonth = effectTime.getMonth(); // 0-11
      const effectDate = effectTime.getDate();
      const effectHour = effectTime.getHours();
      const effectMinute = effectTime.getMinutes();
      const effectSecond = effectTime.getSeconds();

      // 新年逻辑 (12月31日 23:59 开始倒计时)
      const isNewYearEve = effectMonth === 11 && effectDate === 31;
      const isNewYearDay = effectMonth === 0 && effectDate === 1;

      // 倒计时显示时段：
      // 1. 12月31日 23:59:00 - 23:59:59 显示倒计时 (60, 59, 58, ..., 1)
      // 2. 1月1日 00:00:00 - 00:00:59 显示 countdown=0 ("新年快乐")
      const isCountingDown = isNewYearEve && effectHour === 23 && effectMinute === 59;
      const isNewYearMoment = isNewYearDay && effectHour === 0 && effectMinute === 0;

      if (isCountingDown) {
        // 计算倒计时：60秒 - 当前秒数 = 剩余秒数
        const remainingSeconds = 60 - effectSecond;

        // 🔧 只有当秒数真实变化时才更新 state，防止 100ms 频率下的重复触发
        if (remainingSeconds !== prevCountdownRef.current) {
          prevCountdownRef.current = remainingSeconds;
          setCountdown(remainingSeconds);
          setCountdownTimestamp(Date.now()); // 强制更新时间戳，驱动动画

          // --- 倒计时音效逻辑 ---
          // 🔧 提前1秒播放倒计时音效（补偿音频播放延迟）
          if (remainingSeconds === 11) {
            playCountdown();
          }

          // 🔧 最后10秒同时播放心跳音效
          if (remainingSeconds <= 10 && remainingSeconds > 0) {
            // 越接近音量越大
            const volumeMultiplier = 1 - (remainingSeconds / 10);
            playHeartbeat({ volume: 0.3 + volumeMultiplier * 0.5 });
          } else if (remainingSeconds > 10 && remainingSeconds <= 60) {
            // 10秒以上继续播放心跳，但音量较低
            playHeartbeat({ volume: 0.5 + (1 - remainingSeconds/60) * 0.5 });
          }
        }
      } else if (isNewYearMoment) {
        // 新年第一分钟，保持显示 countdown = 0 ("新年快乐")
        if (prevCountdownRef.current !== 0) {
          prevCountdownRef.current = 0;
          setCountdown(0);
          setCountdownTimestamp(Date.now());
        }
      } else {
        // 不在倒计时时段，重置
        if (prevCountdownRef.current !== null) {
          prevCountdownRef.current = null;
          setCountdown(null);
          setCountdownTimestamp(0);
        }
      }

      // 烟花触发: 1月1日 00:00 ~ 01:00 (持续1小时)
      const isCelebrating = isNewYearDay && effectHour === 0;

      if (isCelebrating) {
        if (!showFireworks) setShowFireworks(true);
        // 新年特效延迟3秒触发（等倒计时0秒动画播放完）
        if (effectMinute === 0 && effectSecond >= 3 && effectSecond < 5 && !showNewYearEffect) {
          setShowNewYearEffect(true);
          // 🎵 播放新年庆祝背景音乐（通过 MusicPlayer）
          musicPlayerController.playNewYearMusic();
        }
      } else if (!isManualFireworks && showFireworks) {
        // 只有非测试模式下，且不在庆祝时间内，自动关闭非手动触发的烟花
        // 并排除掉手动激发的干扰
        setShowFireworks(false);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [testMode, testTime, showFireworks, showNewYearEffect, isManualFireworks, displayTimezone]);

  // 设置测试时间
  const setTestTimePreset = (hour, minute, month = 11, date = 31) => {
    setTestMode(true);
    setTestTime({ hour, minute, month, date });

    // 手动同步一下以立即更新预览
    const now = new Date();
    const testDate = new Date(now);
    testDate.setMonth(month);
    testDate.setDate(date);
    testDate.setHours(hour);
    testDate.setMinutes(minute);

    setLocalTime(testDate);
    setBeijingTime(getBeijingTime(testDate));

    // 根据时间判断预设 (冬季标准)
    const timeInMinutes = hour * 60 + minute;
    if (timeInMinutes >= 0 && timeInMinutes < 180) {
      setCurrentPreset('midnight');
    } else if (timeInMinutes < 330) {
      setCurrentPreset('dawn');
    } else if (timeInMinutes < 390) {
      setCurrentPreset('preSunrise');
    } else if (timeInMinutes < 450) {
      setCurrentPreset('sunrise');
    } else if (timeInMinutes < 720) {
      setCurrentPreset('morning');
    } else if (timeInMinutes < 900) {
      setCurrentPreset('noon');
    } else if (timeInMinutes < 960) {
      setCurrentPreset('afternoon');
    } else if (timeInMinutes < 1020) {
      setCurrentPreset('dusk');
    } else if (timeInMinutes < 1080) {
      setCurrentPreset('evening');
    } else {
      setCurrentPreset('night');
    }
  };

  // 手动触发烟花 (用于按键测试)
  const triggerFireworks = () => {
    setShowFireworks(true);
    setIsManualFireworks(true);
    setTimeout(() => {
      setShowFireworks(false);
      setIsManualFireworks(false);
    }, 10000); // 10秒后自动关闭
  };

  // 手动触发新年特效
  const triggerNewYearEffect = () => {
    setShowNewYearEffect(true);
  };

  // 手动触发倒计时 (模拟进入新年倒计时)
  const triggerCountdown = () => {
    setTestTimePreset(23, 59, 11, 31); // 设置为12月31日 23:59
  };

  // 重置为实际时间
  const resetToRealTime = () => {
    setTestMode(false);
  };

  return {
    localTime,
    beijingTime,
    displayTimezone,
    setDisplayTimezone,
    countdown,
    countdownTimestamp, // 添加时间戳用于强制渲染
    showFireworks,
    showNewYearEffect,
    setShowNewYearEffect,
    testMode,
    currentPreset,
    setTestTimePreset,
    triggerFireworks,
    triggerNewYearEffect,
    triggerCountdown,
    resetToRealTime,
  };
};
