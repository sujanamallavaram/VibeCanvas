import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || '';

export function useSocket() {
  const socketRef = useRef(null);
  const [status, setStatus] = useState('disconnected'); // disconnected | connecting | connected | error
  const handlersRef = useRef({});

  useEffect(() => {
    setStatus('connecting');

    const socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      timeout: 20000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setStatus('connected');
    });

    socket.on('disconnect', (reason) => {
      setStatus('disconnected');
      if (reason === 'io server disconnect') {
        socket.connect();
      }
    });

    socket.on('connect_error', () => {
      setStatus('error');
    });

    socket.on('reconnect', () => {
      setStatus('connected');
    });

    socket.on('reconnect_attempt', () => {
      setStatus('connecting');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const emit = useCallback((event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    }
  }, []);

  const on = useCallback((event, handler) => {
    handlersRef.current[event] = handler;
    socketRef.current?.on(event, handler);
  }, []);

  const off = useCallback((event) => {
    if (handlersRef.current[event]) {
      socketRef.current?.off(event, handlersRef.current[event]);
      delete handlersRef.current[event];
    }
  }, []);

  const getSocket = useCallback(() => socketRef.current, []);

  return { emit, on, off, status, getSocket };
}
