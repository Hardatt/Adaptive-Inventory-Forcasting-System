import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

let socketInstance = null;

export const useSocket = () => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io('http://localhost:5000', {
        transports: ['websocket'],
        autoConnect: true,
      });
    }
    setSocket(socketInstance);
  }, []);

  return socket;
};
