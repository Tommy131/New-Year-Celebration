import { useState } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { SOCKET_EVENTS } from '../utils/constants';

export const useOnlineCount = () => {
  const [count, setCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);

  // 在线用户事件处理器
  const onlineEventHandlers = {
    [SOCKET_EVENTS.ONLINE_COUNT]: (newCount) => setCount(newCount),
    [SOCKET_EVENTS.ONLINE_USERS_LIST]: (users) => setOnlineUsers(users)
  };

  // 注册事件监听
  useSocketEvent(onlineEventHandlers, [], 'online');

  return { count, onlineUsers };
};
