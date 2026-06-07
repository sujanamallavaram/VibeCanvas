import { useEffect, useRef } from 'react';

export default function Canvas({
  canvasRef,
  tool,
  spaceDownRef,
  isPanningRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onWheel,
}) {
  const cursorClass = () => {
    if (tool === 'pan') return 'canvas-cursor-grab';
    if (tool === 'eraser') return 'canvas-cursor-eraser';
    return 'canvas-cursor-crosshair';
  };

  // Bind wheel with passive:false to allow preventDefault
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handler = (e) => {
      e.preventDefault();
      onWheel(e);
    };
    canvas.addEventListener('wheel', handler, { passive: false });
    return () => canvas.removeEventListener('wheel', handler);
  }, [canvasRef, onWheel]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full ${cursorClass()}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    />
  );
}
