import { useState, useCallback, useEffect } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';

export const useWishes = () => {
  const [wishes, setWishes] = useState([]);

  // 祝福事件处理器
  const wishEventHandlers = {
    [SOCKET_EVENTS.NEW_WISH]: (wish) => {
      setWishes(prev => [...prev, wish]);
    },

    'initial_wishes': (initialWishes) => {
      setWishes(initialWishes);
    },

    [SOCKET_EVENTS.WISH_ERROR]: (error) => {
      console.error('祝福发送失败:', error.message);
    }
  };

  // 注册事件监听
  useSocketEvent(wishEventHandlers, [], 'wishes');

  // 请求初始祝福列表
  useEffect(() => {
    socketEventManager.emit('get_wishes');
  }, []);

  // 发送祝福
  const sendWish = useCallback((wishText, username, userColor, timezone) => {
    if (!wishText.trim() || !username) {
      return false;
    }

    // 检查用户是否已经发送过愿望
    const hasWished = wishes.some(wish => wish.user === username);
    if (hasWished) {
      console.log('用户已经发送过愿望');
      return false;
    }

    const wish = {
      user: username,
      text: wishText,
      color: userColor,
      timezone: timezone || 'UTC+0',
      time: new Date().toISOString(),
    };

    socketEventManager.emit(SOCKET_EVENTS.SEND_WISH, wish);
    return true;
  }, [wishes]);

  return { wishes, sendWish };
};
