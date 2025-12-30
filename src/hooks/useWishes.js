import { useState, useRef, useCallback, useEffect } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';
import { useSound } from './useSound';
import { logger } from '../utils/logger';

export const useWishes = () => {
  const [wishes, setWishes] = useState([]);
  const { playWish } = useSound();

  // 祝福事件处理器
  const wishEventHandlers = {
    [SOCKET_EVENTS.NEW_WISH]: (wish) => {
      setWishes(prev => [...prev, wish]);
      playWish({ volume: 0.6 }); // 播放新祝福音效
    },

    [SOCKET_EVENTS.INITIAL_WISHES]: (initialWishes) => {
      logger.log('🎁 收到历史祝福:', initialWishes?.length || 0, '条');
      setWishes(Array.isArray(initialWishes) ? initialWishes : []);
    },

    [SOCKET_EVENTS.WISH_DELETED]: ({ wishId }) => {
      logger.log('🗑️ 祝福已被删除:', wishId);
      setWishes(prev => prev.filter(w => w.id !== wishId && w.id !== parseInt(wishId)));
    },

    [SOCKET_EVENTS.WISH_ERROR]: (error) => {
      logger.error('祝福发送失败:', error.message);
    }
  };

  // 注册事件监听
  useSocketEvent(wishEventHandlers, [], 'wishes');

  const fetchedRef = useRef(false);

  // 请求初始祝福列表
  useEffect(() => {
    if (fetchedRef.current) return;

    logger.log('📤 请求历史祝福...');
    socketEventManager.emit('get_wishes');
    fetchedRef.current = true;
  }, []);

  // 发送祝福
  const sendWish = useCallback((wishText, username, userColor, timezone) => {
    if (!wishText.trim() || !username) {
      return false;
    }

    // 检查用户是否已经发送过愿望
    const hasWished = wishes.some(wish => wish.user === username);
    if (hasWished) {
      logger.log('用户已经发送过愿望');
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

