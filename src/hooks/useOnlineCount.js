import { useState, useEffect, useRef } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { SOCKET_EVENTS } from '../utils/constants';
import { logger } from '../utils/logger';

export const useOnlineCount = () => {
  const [count, setCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [guestInfo, setGuestInfo] = useState(null);
  const fetchedRef = useRef(false);

  // 在线用户事件处理器
  const onlineEventHandlers = {
    // ...同一份逻辑...
    'online_data_v2': (data) => {
      if (data.users) setOnlineUsers(data.users);
      if (data.guests) setGuestInfo(data.guests);
      if (typeof data.totalOnline === 'number') setCount(data.totalOnline);
    },
    [SOCKET_EVENTS.ONLINE_COUNT]: (newCount) => setCount(newCount),
    [SOCKET_EVENTS.ONLINE_USERS_LIST]: (users) => setOnlineUsers(users)
  };

  // 注册事件监听
  useSocketEvent(onlineEventHandlers, [], 'online');

  // 初始化请求数据
  useEffect(() => {
    if (fetchedRef.current) return;

    logger.log('📤 请求实时在线数据...');
    socketEventManager.emit('request_online_data');
    fetchedRef.current = true;
  }, []);

  return { count, onlineUsers, guestInfo };
};


