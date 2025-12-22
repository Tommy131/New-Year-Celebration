import { useState, useEffect } from 'react';
import { socket } from '../services/socket';

export const useWishes = () => {
  const [wishes, setWishes] = useState([]);

  useEffect(() => {
    // 监听新祝福
    socket.on('new_wish', (wish) => {
      setWishes(prev => [...prev, wish]);
    });

    // 监听初始祝福列表
    socket.on('initial_wishes', (initialWishes) => {
      setWishes(initialWishes);
    });

    // 监听祝福错误
    socket.on('wish_error', (error) => {
      console.error('祝福发送失败:', error.message);
    });

    // 请求初始祝福列表
    socket.emit('get_wishes');

    return () => {
      socket.off('new_wish');
      socket.off('initial_wishes');
      socket.off('wish_error');
    };
  }, []);

  const sendWish = (wishText, username, userColor, timezone) => {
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

    socket.emit('send_wish', wish);
    return true;
  };

  return { wishes, sendWish };
};
