import { useState, useEffect, useRef } from 'react';
import { getBeijingTime } from '../utils/time';
import { useSound } from './useSound';
import { musicPlayerController } from '../services/musicPlayerController';
import { STORAGE_KEYS } from '../utils/constants';

export const useTime = () => {
  const [localTime, setLocalTime] = useState(new Date());
  const [beijingTime, setBeijingTime] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState('local');
  const [countdown, setCountdown] = useState(null);
  const [countdownTimestamp, setCountdownTimestamp] = useState(0); // 用于强制重新渲染
  const [showFireworks, setShowFireworks] = useState(false);
  const [showNewYearEffect, setShowNewYearEffect] = useState(false);
  const [isManualFireworks, setIsManualFireworks] = useState(false);

  // 测试模式相关状态 - 增加持久化读取
  const [testMode, setTestMode] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.TEST_MODE);
    return stored ? JSON.parse(stored).testMode : false;
  });

  const [testTime, setTestTime] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.TEST_MODE);
    return stored ? JSON.parse(stored).testTime : { hour: 10, minute: 0, month: 11, date: 31, second: 0 };
  });

  const [currentPreset, setCurrentPreset] = useState('morning');
  const testStartTime = useRef(null); // 记录测试开始的时间戳

  // 核心：在初次挂载时将 ref 从存储中恢复（因为 useRef 初始值不能是函数）
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.TEST_MODE);
    if (stored) {
      testStartTime.current = JSON.parse(stored).testStartTime;
    }
  }, []);
  const prevCountdownRef = useRef(null); // 追踪上一次的倒计时值，避免重复设置相同值
  const hasPlayedCountdownRef = useRef(false); // 追踪当前周期内是否已播放人声倒数
  const hasShownEffectRef = useRef(false); // 追踪特效是否已展示，防止无限循环
  const { playHeartbeat, playCountdown, soundManager } = useSound();


  useEffect(() => {
    // 🔧 提高检测频率至 100ms，确保感知不到卡顿或跳秒
    const timer = setInterval(() => {
      const now = new Date();
      let activeDate = now;

      if (testMode) {
        if (!testStartTime.current) {
          testStartTime.current = now.getTime();
          // 如果没有记录开始时间，同步到缓存
          localStorage.setItem(STORAGE_KEYS.TEST_MODE, JSON.stringify({
            testMode: true,
            testTime,
            testStartTime: testStartTime.current
          }));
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
        activeDate.setSeconds((testTime.second || 0) + elapsedSeconds);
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

      // 🎯 根据用户选择的显示时区来计算倒计时
      const effectTime = displayTimezone === 'local' ? activeDate : bjTime;

      // 计算距离下一个 1月1日 00:00:00 的精确秒数
      const currentYear = effectTime.getFullYear();
      const currentMonth = effectTime.getMonth();
      const currentDate = effectTime.getDate();

      // 目标时间：当前年份的跨年夜（12月31日 23:59:59.999 之后的一刻）
      // 或者如果是1月1日凌晨，则目标是“刚刚过去”的那个0点
      let targetJan1;
      if (currentMonth === 0 && currentDate === 1) {
        targetJan1 = new Date(currentYear, 0, 1, 0, 0, 0);
      } else {
        targetJan1 = new Date(currentYear + 1, 0, 1, 0, 0, 0);
      }

      // 计算差值（秒）
      const diffMs = targetJan1.getTime() - effectTime.getTime();
      const totalRemainingSeconds = Math.ceil(diffMs / 1000);

      // --- 倒计时显示逻辑 ---
      // 仅在跨年前 60 秒内显示大倒计时
      const isCountingDown = totalRemainingSeconds > 0 && totalRemainingSeconds <= 60;
      // 跨年后 60 秒内显示“新年快乐” (countdown = 0)
      const isJustAfterNewYear = totalRemainingSeconds <= 0 && totalRemainingSeconds > -60;

      if (isCountingDown) {
        hasShownEffectRef.current = false; // 还在倒计时中，重置触发标记，准备迎接零点

        if (totalRemainingSeconds !== prevCountdownRef.current) {
          prevCountdownRef.current = totalRemainingSeconds;
          setCountdown(totalRemainingSeconds);
          setCountdownTimestamp(Date.now());

          // --- 倒计时音效追赶逻辑 ---
          // 只要在 10 秒内，且还没播放过人声，就触发播放
          if (totalRemainingSeconds <= 10 && totalRemainingSeconds > 0 && !hasPlayedCountdownRef.current) {
            const audio = playCountdown();
            if (audio) {
              // 关键：根据当前秒数 seek 到对应位置 (假设音频是标准的从 10 开始倒数)
              const jumpTo = 10 - totalRemainingSeconds;
              if (jumpTo > 0.1) {
                audio.currentTime = jumpTo;
              }
            }
            hasPlayedCountdownRef.current = true;
          } else if (totalRemainingSeconds === 11 && !hasPlayedCountdownRef.current) {
            // 在 11 秒时预热触发
            playCountdown();
            hasPlayedCountdownRef.current = true;
          }

          if (totalRemainingSeconds <= 10) {
            const volumeMultiplier = 1 - (totalRemainingSeconds / 10);
            playHeartbeat({ volume: 0.3 + volumeMultiplier * 0.5 });
          } else {
            playHeartbeat({ volume: 0.5 + (1 - totalRemainingSeconds/60) * 0.5 });
          }
        }
      } else if (isJustAfterNewYear) {
        hasPlayedCountdownRef.current = false; // 重置标识以便下次测试使用
        if (prevCountdownRef.current !== 0) {
          prevCountdownRef.current = 0;
          setCountdown(0);
          setCountdownTimestamp(Date.now());
        }
      } else {
        hasPlayedCountdownRef.current = false;
        if (prevCountdownRef.current !== null) {
          prevCountdownRef.current = null;
          setCountdown(null);
          setCountdownTimestamp(0);
        }
      }

      // --- 特效与音乐触发逻辑 ---
      // 只要在跨年后 1 小时内进入页面，都应该有烟花（showFireworks）
      const isCelebrating = totalRemainingSeconds <= 0 && totalRemainingSeconds > -3600;
      if (isCelebrating) {
        if (!showFireworks) setShowFireworks(true);

        // 新年大特效：跨年后 5 分钟内进入且还未显示过，则自动触发
        // 增加 !hasShownEffectRef.current 判定，防止关闭后由于 setInterval 再次触发
        if (totalRemainingSeconds <= 0 && totalRemainingSeconds > -300 && !showNewYearEffect && !hasShownEffectRef.current) {
          setShowNewYearEffect(true);
          hasShownEffectRef.current = true; // 标记为已展示
          musicPlayerController.playNewYearMusic();
        }
      } else if (!isManualFireworks && showFireworks) {
        setShowFireworks(false);
        hasShownEffectRef.current = false; // 庆祝时段结束，重置标记
      }
    }, 100);

    return () => clearInterval(timer);
  }, [testMode, testTime, showFireworks, showNewYearEffect, isManualFireworks, displayTimezone]);

  // 设置测试时间
  const setTestTimePreset = (hour, minute, month = 11, date = 31, second = 0) => {
    const startTime = new Date().getTime();
    setTestMode(true);
    testStartTime.current = startTime;
    setTestTime({ hour, minute, month, date, second });

    // 持久化到 localStorage
    localStorage.setItem(STORAGE_KEYS.TEST_MODE, JSON.stringify({
      testMode: true,
      testTime: { hour, minute, month, date, second },
      testStartTime: startTime
    }));

    // 手动同步一下以立即更新预览
    const now = new Date();
    const testDate = new Date(now);
    testDate.setMonth(month);
    testDate.setDate(date);
    testDate.setHours(hour);
    testDate.setMinutes(minute);
    testDate.setSeconds(second);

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

  // 手动触发倒计时 (模拟进入跨年冲刺)
  // 默认设置为 15 秒，方便测试完整闭环 (倒计时->新年瞬间->特效)
  const triggerCountdown = (secondsBefore = 15) => {
    // 目标是 23:59:60 (即 00:00:00)
    // 我们倒推回 secondsBefore 秒
    const targetDate = new Date(2025, 11, 31, 23, 59, 60); // 这是一个技巧，Date会自动处理
    targetDate.setSeconds(targetDate.getSeconds() - secondsBefore);

    setTestTimePreset(
      targetDate.getHours(),
      targetDate.getMinutes(),
      targetDate.getMonth(),
      targetDate.getDate(),
      targetDate.getSeconds()
    );
  };

  // 重置为实际时间
  const resetToRealTime = () => {
    setTestMode(false);
    testStartTime.current = null;
    localStorage.removeItem(STORAGE_KEYS.TEST_MODE);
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
