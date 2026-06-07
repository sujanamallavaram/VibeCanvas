import { useState, useRef, useCallback } from 'react';
import { worldToScreen } from '../utils/canvasUtils';

export default function ImageWidget({ image, viewport, onMove }) {
  const [isDragging, setIsDragging] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  const screen = worldToScreen(image.x, image.y, viewport);
  const w = image.width * viewport.scale;
  const h = image.height * viewport.scale;

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
    dragOffsetRef.current = { x: e.clientX - screen.x, y: e.clientY - screen.y };

    const handleMouseMove = (me) => {
      const newScreenX = me.clientX - dragOffsetRef.current.x;
      const newScreenY = me.clientY - dragOffsetRef.current.y;
      const worldX = (newScreenX - viewport.panX) / viewport.scale;
      const worldY = (newScreenY - viewport.panY) / viewport.scale;
      onMove?.(image.id, worldX, worldY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [screen.x, screen.y, viewport, image.id, onMove]);

  if (loadError) return null;

  return (
    <div
      className={`absolute rounded-lg overflow-hidden shadow-xl border-2 border-white/20
                  ${isDragging ? 'scale-105 border-white/50' : ''} transition-transform duration-100`}
      style={{
        left: screen.x,
        top: screen.y,
        width: w,
        height: h,
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isDragging ? 40 : 5,
      }}
      onMouseDown={handleMouseDown}
    >
      <img
        src={image.src}
        alt=""
        className="w-full h-full object-cover pointer-events-none"
        onError={() => setLoadError(true)}
        draggable={false}
        crossOrigin="anonymous"
      />
    </div>
  );
}
