import { useState, useRef, useCallback } from 'react';
import { X } from 'lucide-react';
import { worldToScreen } from '../utils/canvasUtils';

const REACTIONS = ['🔥', '💀', '💯', '👍'];

export default function StickyNote({
  note,
  viewport,
  onMove,
  onTextChange,
  onReact,
  isOwn,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const noteRef = useRef(null);

  const screen = worldToScreen(note.x, note.y, viewport);

  const handleMouseDown = useCallback((e) => {
    if (e.target.tagName === 'TEXTAREA' || e.target.closest('.reaction-btn')) return;
    e.preventDefault();
    setIsDragging(true);
    dragOffsetRef.current = {
      x: e.clientX - screen.x,
      y: e.clientY - screen.y,
    };

    const handleMouseMove = (me) => {
      const newScreenX = me.clientX - dragOffsetRef.current.x;
      const newScreenY = me.clientY - dragOffsetRef.current.y;
      const worldX = (newScreenX - viewport.panX) / viewport.scale;
      const worldY = (newScreenY - viewport.panY) / viewport.scale;
      onMove?.(note.id, worldX, worldY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [screen.x, screen.y, viewport, note.id, onMove]);

  const totalReactions = Object.values(note.reactions || {}).reduce((a, b) => a + b, 0);

  return (
    <div
      ref={noteRef}
      className={`absolute rounded-xl shadow-xl no-select ${isDragging ? 'scale-105' : ''} transition-transform duration-100`}
      style={{
        left: screen.x,
        top: screen.y,
        width: 200 * viewport.scale,
        minHeight: 160 * viewport.scale,
        backgroundColor: note.color || '#FFF9C4',
        transform: `scale(1)`,
        transformOrigin: 'top left',
        zIndex: isDragging ? 50 : 10,
        cursor: isDragging ? 'grabbing' : 'grab',
        padding: `${12 * viewport.scale}px`,
        fontSize: `${13 * viewport.scale}px`,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-1" style={{ marginBottom: `${6 * viewport.scale}px` }}>
        <span
          className="font-semibold truncate"
          style={{ fontSize: `${10 * viewport.scale}px`, color: '#555', maxWidth: '80%' }}
        >
          {note.authorName || 'Unknown'}
        </span>
      </div>

      {/* Text area */}
      <textarea
        className="sticky-textarea w-full"
        style={{
          height: `${80 * viewport.scale}px`,
          fontSize: `${13 * viewport.scale}px`,
          color: '#1a1a1a',
          background: 'transparent',
          border: 'none',
          outline: 'none',
          resize: 'none',
          fontFamily: 'Inter, sans-serif',
          cursor: 'text',
        }}
        value={note.text}
        onChange={(e) => onTextChange?.(note.id, e.target.value)}
        placeholder="Type something..."
        onClick={(e) => e.stopPropagation()}
      />

      {/* Reactions */}
      <div className="flex items-center gap-1 mt-2 flex-wrap" style={{ marginTop: `${6 * viewport.scale}px`, gap: `${4 * viewport.scale}px` }}>
        {REACTIONS.map((emoji) => {
          const count = note.reactions?.[emoji] || 0;
          return (
            <button
              key={emoji}
              className="reaction-btn flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium
                         bg-black/10 hover:bg-black/20 active:scale-90 transition-all"
              style={{
                fontSize: `${11 * viewport.scale}px`,
                padding: `${2 * viewport.scale}px ${6 * viewport.scale}px`,
                cursor: 'pointer',
                border: 'none',
              }}
              onClick={(e) => {
                e.stopPropagation();
                onReact?.(note.id, emoji);
              }}
            >
              {emoji}
              {count > 0 && (
                <span style={{ marginLeft: 2, color: '#333' }}>{count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
