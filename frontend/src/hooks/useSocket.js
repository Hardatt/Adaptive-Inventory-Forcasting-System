import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

let socketInstance = null;

/**
 * Hook: returns socket.io client instance (singleton).
 */
export const useSocket = () => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io('http://localhost:5000', {
        transports: ['websocket'],
        autoConnect: true,
      });
    }
    socketRef.current = socketInstance;

    return () => {
      // Don't disconnect on unmount — keep singleton
    };
  }, []);

  return socketRef.current;
};
