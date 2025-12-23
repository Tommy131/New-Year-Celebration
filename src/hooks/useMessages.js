import { useState, useRef, useCallback, useEffect } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';
import { useSound } from './useSound';

export const useMessages = () => {
  const [messages, setMessages] = useState([]);
  const [danmakus, setDanmakus] = useState([]);
  const { playPop } = useSound();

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

      playPop({ volume: 0.3 }); // 播放新消息音效 (较低音量避免嘈杂)
    },

    [SOCKET_EVENTS.INITIAL_MESSAGES]: (initialMessages) => {
      console.log('📨 收到历史消息:', initialMessages?.length || 0, '条');
      setMessages(Array.isArray(initialMessages) ? initialMessages : []);
    }
  };

  // 注册事件监听
  useSocketEvent(messageEventHandlers, [], 'messages');

  const fetchedRef = useRef(false);

  // 请求初始消息
  useEffect(() => {
    if (fetchedRef.current) return;

    console.log('📤 请求历史消息...');
    socketEventManager.emit('get_messages');
    fetchedRef.current = true;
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
