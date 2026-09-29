import { createContext, useContext, useEffect } from 'react';
import socket from '../lib/socket';
import useAuthStore from '../store/useAuthStore';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!user?._id) {
      return;
    }

    const handleConnect = () => {
      console.log('[SOCKET TEST] Connected:', socket.id);
      socket.emit('join', user._id);
      console.log('[SOCKET TEST] Join emitted:', user._id);
    };

    socket.on('connect', handleConnect);

    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.disconnect();
    };
  }, [user?._id]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}