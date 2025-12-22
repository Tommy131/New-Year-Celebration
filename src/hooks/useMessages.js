import { useState, useEffect } from 'react';
import { socket } from '../services/socket';

export const useMessages = () => {
  const [messages, setMessages] = useState([]);
  const [danmakus, setDanmakus] = useState([]);

  useEffect(() => {
    // 监听新消息
    socket.on('new_message', (message) => {
      setMessages(prev => [...prev, message]);

      // 添加到弹幕
      setDanmakus(prev => [...prev, {
        id: Date.now() + Math.random(),
        text: message.text,
        color: message.color,
        user: message.user
      }]);
    });

    // 监听初始消息列表
    socket.on('initial_messages', (initialMessages) => {
      setMessages(initialMessages);
    });

    // 请求初始消息列表
    socket.emit('get_messages');

    return () => {
      socket.off('new_message');
      socket.off('initial_messages');
    };
  }, []);

  const sendMessage = (messageText, username, userColor, timezone) => {
    if (!messageText.trim() || !username) {
      return false;
    }

    const message = {
      user: username,
      text: messageText,
      color: userColor,
      timezone: timezone || 'UTC+0',
      time: new Date().toISOString(),
    };

    socket.emit('send_message', message);
    return true;
  };

  return { messages, danmakus, sendMessage };
};
