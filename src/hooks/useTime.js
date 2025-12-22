import { useState, useEffect } from 'react';
import { getBeijingTime } from '../utils/time';

export const useTime = () => {
  const [localTime, setLocalTime] = useState(new Date());
  const [beijingTime, setBeijingTime] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState('local');
  const [countdown, setCountdown] = useState(null);
  const [showFireworks, setShowFireworks] = useState(false);

  // 测试模式相关状态
  const [testMode, setTestMode] = useState(false);
  const [testTime, setTestTime] = useState({ hour: 10, minute: 0 });
  const [currentPreset, setCurrentPreset] = useState('morning');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();

      if (!testMode) {
        setLocalTime(now);
        const bjTime = getBeijingTime(now);
        setBeijingTime(bjTime);

        const bjHour = bjTime.getHours();
        const bjMinute = bjTime.getMinutes();
        const bjSecond = bjTime.getSeconds();

        if (bjHour === 23 && bjMinute === 59) {
          setCountdown(60 - bjSecond);
        } else if (bjHour === 0 && bjMinute === 0 && bjSecond < 30) {
          setShowFireworks(true);
          setCountdown(null);
        } else {
          setCountdown(null);
          if (bjSecond > 30) {
            setShowFireworks(false);
          }
        }
      } else {
        // 测试模式：使用固定的测试时间
        const testDate = new Date(now);
        testDate.setHours(testTime.hour);
        testDate.setMinutes(testTime.minute);
        testDate.setSeconds(now.getSeconds());
        setLocalTime(testDate);
        setBeijingTime(testDate);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [testMode, testTime]);

  // 设置测试时间
  const setTestTimePreset = (hour, minute) => {
    setTestMode(true);
    setTestTime({ hour, minute });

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

  // 手动触发烟花
  const triggerFireworks = () => {
    setShowFireworks(true);
    setTimeout(() => {
      setShowFireworks(false);
    }, 10000); // 10秒后自动关闭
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
    testMode,
    currentPreset,
    setTestTimePreset,
    triggerFireworks,
    resetToRealTime,
  };
};
