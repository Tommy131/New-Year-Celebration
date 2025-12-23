import { useState, useCallback, useEffect } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';

export const useMessages = () => {
  const [messages, setMessages] = useState([]);
  const [danmakus, setDanmakus] = useState([]);

  // 消息事件处理器
  const messageEventHandlers = {
    [SOCKET_EVENTS.NEW_MESSAGE]: (message) => {
      setMessages(prev => [...prev, message]);

      // 添加到弹幕
      setDanmakus(prev => [...prev, {
        id: Date.now() + Math.random(),
        text: message.text,
        color: message.color,
        user: message.user
      }]);
    },

    'initial_messages': (initialMessages) => {
      setMessages(initialMessages);
    }
  };

  // 注册事件监听
  useSocketEvent(messageEventHandlers, [], 'messages');

  // 请求初始消息
  useEffect(() => {
    socketEventManager.emit('get_messages');
  }, []);

  // 发送消息
  const sendMessage = useCallback((messageText, username, userColor, timezone) => {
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

    socketEventManager.emit(SOCKET_EVENTS.SEND_MESSAGE, message);
    return true;
  }, []);

  return { messages, danmakus, sendMessage };
};
