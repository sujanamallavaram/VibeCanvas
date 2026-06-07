import { useState, useCallback, useRef } from 'react';

export function useCursors(users) {
  const [cursors, setCursors] = useState({});
  const emojiTimeouts = useRef({});

  const updateCursor = useCallback((userId, x, y, emoji) => {
    setCursors((prev) => {
      const user = users?.[userId];
      return {
        ...prev,
        [userId]: {
          x,
          y,
          emoji: emoji || null,
          name: user?.name || prev[userId]?.name || 'Unknown',
          color: user?.color || prev[userId]?.color || '#FF006E',
          updatedAt: Date.now(),
        },
      };
    });

    if (emoji) {
      clearTimeout(emojiTimeouts.current[userId]);
      emojiTimeouts.current[userId] = setTimeout(() => {
        setCursors((prev) => {
          if (!prev[userId]) return prev;
          return { ...prev, [userId]: { ...prev[userId], emoji: null } };
        });
      }, 2500);
    }
  }, [users]);

  const removeCursor = useCallback((userId) => {
    setCursors((prev) => {
      const next = { ...prev };
      delete next[userId];
      return next;
    });
    clearTimeout(emojiTimeouts.current[userId]);
  }, []);

  const clearCursors = useCallback(() => {
    setCursors({});
    Object.values(emojiTimeouts.current).forEach(clearTimeout);
    emojiTimeouts.current = {};
  }, []);

  return { cursors, updateCursor, removeCursor, clearCursors };
}
