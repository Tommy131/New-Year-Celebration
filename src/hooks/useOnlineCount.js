import { useState, useEffect } from 'react';
import { socket } from '../services/socket';

export const useOnlineCount = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    socket.on('online_count', (newCount) => {
      setCount(newCount);
    });

    return () => {
      socket.off('online_count');
    };
  }, []);

  return count;
};
