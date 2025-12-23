import { useState, useEffect } from 'react';
import { getBeijingTime } from '../utils/time';

export const useTime = () => {
  const [localTime, setLocalTime] = useState(new Date());
  const [beijingTime, setBeijingTime] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState('local');
  const [countdown, setCountdown] = useState(null);
  const [showFireworks, setShowFireworks] = useState(false);
  const [showNewYearEffect, setShowNewYearEffect] = useState(false);
  const [isManualFireworks, setIsManualFireworks] = useState(false);

  // 测试模式相关状态
  const [testMode, setTestMode] = useState(false);
  const [testTime, setTestTime] = useState({ hour: 10, minute: 0, month: 11, date: 31 });
  const [currentPreset, setCurrentPreset] = useState('morning');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      let activeDate = now;

      if (testMode) {
        activeDate = new Date(now);
        activeDate.setMonth(testTime.month);
        activeDate.setDate(testTime.date);

        // 🔧 修复: 正确处理分钟和秒的进位
        const currentSeconds = now.getSeconds();
        let adjustedMinute = testTime.minute;
        let adjustedHour = testTime.hour;
        let adjustedDate = testTime.date;
        let adjustedMonth = testTime.month;

        // 当秒数达到60时，分钟+1
        if (currentSeconds >= 60) {
          adjustedMinute += Math.floor(currentSeconds / 60);
        }

        // 处理分钟进位到小时
        if (adjustedMinute >= 60) {
          adjustedHour += Math.floor(adjustedMinute / 60);
          adjustedMinute = adjustedMinute % 60;
        }

        // 处理小时进位到天（跨越午夜）
        if (adjustedHour >= 24) {
          adjustedDate += Math.floor(adjustedHour / 24);
          adjustedHour = adjustedHour % 24;

          // 处理月份切换（12月31日 -> 1月1日）
          if (adjustedMonth === 11 && adjustedDate > 31) {
            adjustedMonth = 0;
            adjustedDate = 1;
          }
        }

        activeDate.setMonth(adjustedMonth);
        activeDate.setDate(adjustedDate);
        activeDate.setHours(adjustedHour);
        activeDate.setMinutes(adjustedMinute);
        activeDate.setSeconds(currentSeconds % 60);
      }

      setLocalTime(activeDate);
      const bjTime = getBeijingTime(activeDate);
      setBeijingTime(bjTime);

      const bjMonth = bjTime.getMonth(); // 0-11
      const bjDate = bjTime.getDate();
      const bjHour = bjTime.getHours();
      const bjMinute = bjTime.getMinutes();
      const bjSecond = bjTime.getSeconds();

      // 新年逻辑 (12月31日 23:59 开始倒计时)
      const isNewYearEve = bjMonth === 11 && bjDate === 31;
      const isNewYearDay = bjMonth === 0 && bjDate === 1;

      if (isNewYearEve && bjHour === 23 && bjMinute === 59) {
        setCountdown(60 - bjSecond);
      } else {
        setCountdown(null);
      }

      // 烟花触发: 1月1日 00:00 ~ 01:00 (持续1小时)
      const isCelebrating = isNewYearDay && bjHour === 0;

      if (isCelebrating) {
        if (!showFireworks) setShowFireworks(true);
        // 新年特效仅在刚进入0点触发一次
        if (bjMinute === 0 && bjSecond < 2 && !showNewYearEffect) {
          setShowNewYearEffect(true);
        }
      } else if (!isManualFireworks && showFireworks) {
        // 只有非测试模式下，且不在庆祝时间内，自动关闭非手动触发的烟花
        // 并排除掉手动激发的干扰
        setShowFireworks(false);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [testMode, testTime, showFireworks, showNewYearEffect, isManualFireworks]);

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
