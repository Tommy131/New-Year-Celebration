import { useState, useEffect } from 'react';
import { socket } from '../services/socket';

export const useOnlineCount = () => {
  const [count, setCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    socket.on('online_count', (newCount) => {
      setCount(newCount);
    });

    socket.on('online_users_list', (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.off('online_count');
      socket.off('online_users_list');
    };
  }, []);

  return { count, onlineUsers };
};
