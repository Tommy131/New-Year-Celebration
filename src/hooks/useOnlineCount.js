import { useState } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { SOCKET_EVENTS } from '../utils/constants';

export const useOnlineCount = () => {
  const [count, setCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [guestInfo, setGuestInfo] = useState(null); // { count: number } 或 [{ ip: string }]

  // 在线用户事件处理器
  const onlineEventHandlers = {
    // 新版 API: online_data_v2
    'online_data_v2': (data) => {
      console.log('📊 在线数据 (v2):', data);

      // 设置已登录用户列表
      if (data.users) {
        setOnlineUsers(data.users);
      }

      // 设置访客信息（管理员看到IP数组，普通用户看到计数）
      if (data.guests) {
        setGuestInfo(data.guests);
      }

      // 设置总在线人数
      if (typeof data.totalOnline === 'number') {
        setCount(data.totalOnline);
      }
    },

    // 保留旧版 API 兼容性
    [SOCKET_EVENTS.ONLINE_COUNT]: (newCount) => setCount(newCount),
    [SOCKET_EVENTS.ONLINE_USERS_LIST]: (users) => setOnlineUsers(users)
  };

  // 注册事件监听
  useSocketEvent(onlineEventHandlers, [], 'online');

  return {
    count,
    onlineUsers,
    guestInfo // 新增：访客信息
  };
};

