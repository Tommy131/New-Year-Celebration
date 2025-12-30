import { useState, useRef, useCallback, useEffect } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';
import { useSound } from './useSound';
import { logger } from '../utils/logger';

export const useMessages = (currentUsername = '') => {
  const [messages, setMessages] = useState([]);
  const [danmakus, setDanmakus] = useState([]);
  const { playPop } = useSound();

  // 消息事件处理器
  const messageEventHandlers = {
    [SOCKET_EVENTS.NEW_MESSAGE]: (message) => {
      setMessages(prev => [...prev, message]);

      const newId = Date.now() + Math.random();
      // 添加到弹幕
      setDanmakus(prev => [...prev, {
        id: newId,
        text: message.text,
        color: message.color,
        user: message.user
      }]);

      // 🕒 18秒后移除该弹幕（略长于最长动画时间16秒），防止切换视图时重播
      setTimeout(() => {
        setDanmakus(prev => prev.filter(dm => dm.id !== newId));
      }, 18000);

      // 🔇 只在收到其他人的消息时播放音效，自己发送的消息不播放
      if (message.user !== currentUsername) {
        playPop({ volume: 0.3 }); // 播放新消息音效 (较低音量避免嘈杂)
      }
    },

    [SOCKET_EVENTS.INITIAL_MESSAGES]: (initialMessages) => {
      logger.log('📨 收到历史消息:', initialMessages?.length || 0, '条');
      setMessages(Array.isArray(initialMessages) ? initialMessages : []);
    },

    [SOCKET_EVENTS.MESSAGE_DELETED]: ({ messageId }) => {
      logger.log('🗑️ 消息已被删除:', messageId);
      setMessages(prev => prev.filter(m => m.id !== messageId));
    }
  };

  // 注册事件监听
  useSocketEvent(messageEventHandlers, [currentUsername], 'messages');

  const fetchedRef = useRef(false);

  // 请求初始消息
  useEffect(() => {
    if (fetchedRef.current) return;

    logger.log('📤 请求历史消息...');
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

