import { useRef, useCallback, useEffect } from 'react';
import {
  setupHiDPICanvas,
  drawStroke,
  drawGrid,
  screenToWorld,
  clampScale,
  getCanvasBg,
} from '../utils/canvasUtils';
import { v4 as uuidv4 } from 'uuid';

const THROTTLE_MS = 16;

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable;
}

export function useCanvas({ onDrawStart, onDrawMove, onDrawEnd, tool, color, size, isDark = false }) {
  const canvasRef = useRef(null);
  const ctxRef    = useRef(null);

  const strokesRef       = useRef([]);
  const activeStrokesRef = useRef(new Map());
  const viewportRef      = useRef({ panX: 0, panY: 0, scale: 1 });

  const isDrawingRef     = useRef(false);
  const currentStrokeRef = useRef(null);
  const isPanningRef     = useRef(false);
  const lastPanPointRef  = useRef({ x: 0, y: 0 });
  const spaceDownRef     = useRef(false);
  const lastThrottleRef  = useRef(0);
  const rafRef           = useRef(null);
  const needsRedrawRef   = useRef(true);
  const renderRef        = useRef(null);

  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark; // kept fresh every render — no stale closure in RAF

  const getViewport    = useCallback(() => viewportRef.current, []);
  const requestRedraw  = useCallback(() => { needsRedrawRef.current = true; }, []);

  // renderRef is reassigned every React render so it always captures
  // the latest isDark / tool props without stale closures.
  renderRef.current = () => {
    // Schedule next frame first so a bail-out never breaks the loop
    rafRef.current = requestAnimationFrame(renderRef.current);

    const canvas = canvasRef.current;
    const ctx    = ctxRef.current;
    if (!canvas || !ctx || !needsRedrawRef.current) return;
    needsRedrawRef.current = false;

    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return;

    const canvasBg = getCanvasBg(isDarkRef.current);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = canvasBg;
    ctx.fillRect(0, 0, width, height);

    drawGrid(ctx, width, height, viewportRef.current, isDarkRef.current);

    for (const stroke of strokesRef.current) {
      drawStroke(ctx, stroke, viewportRef.current, canvasBg);
    }
    for (const [, stroke] of activeStrokesRef.current) {
      if (stroke?.points?.length > 0) {
        drawStroke(ctx, stroke, viewportRef.current, canvasBg);
      }
    }
  };

  // Mount: init canvas + kick off RAF loop once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const init = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width > 0 && height > 0) {
        ctxRef.current = setupHiDPICanvas(canvas, width, height);
        needsRedrawRef.current = true;
      }
    };

    const ro = new ResizeObserver(init);
    ro.observe(canvas);
    init();

    rafRef.current = requestAnimationFrame(renderRef.current);
    return () => {
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []); // intentionally empty — renderRef.current always has latest closure

  // Trigger a redraw whenever isDark changes so background swaps immediately
  useEffect(() => {
    needsRedrawRef.current = true;
  }, [isDark]);

  // Space-bar pan — skip when focus is inside a text input / textarea
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingTarget(document.activeElement)) return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        spaceDownRef.current = true;
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') spaceDownRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup',   onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup',   onKeyUp);
    };
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (e.button === 1 || spaceDownRef.current || tool === 'pan') {
      isPanningRef.current = true;
      lastPanPointRef.current = { x: e.clientX, y: e.clientY };
      return;
    }
    if (tool !== 'pen' && tool !== 'eraser') return;

    e.preventDefault();
    isDrawingRef.current = true;

    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const world  = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, viewportRef.current);

    currentStrokeRef.current = { id: uuidv4(), points: [world], color, size, tool };
    activeStrokesRef.current.set('local', currentStrokeRef.current);
    onDrawStart?.({ x: world.x, y: world.y, color, size, tool });
    needsRedrawRef.current = true;
  }, [tool, color, size, onDrawStart]);

  const handlePointerMove = useCallback((e) => {
    if (isPanningRef.current) {
      const dx = e.clientX - lastPanPointRef.current.x;
      const dy = e.clientY - lastPanPointRef.current.y;
      viewportRef.current = {
        ...viewportRef.current,
        panX: viewportRef.current.panX + dx,
        panY: viewportRef.current.panY + dy,
      };
      lastPanPointRef.current = { x: e.clientX, y: e.clientY };
      needsRedrawRef.current = true;
      return;
    }
    if (!isDrawingRef.current || !currentStrokeRef.current) return;

    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const world  = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, viewportRef.current);

    currentStrokeRef.current.points.push(world);
    activeStrokesRef.current.set('local', currentStrokeRef.current);
    needsRedrawRef.current = true;

    const now = Date.now();
    if (now - lastThrottleRef.current >= THROTTLE_MS) {
      lastThrottleRef.current = now;
      onDrawMove?.({ x: world.x, y: world.y });
    }
  }, [onDrawMove]);

  const handlePointerUp = useCallback(() => {
    if (isPanningRef.current) { isPanningRef.current = false; return; }
    if (!isDrawingRef.current || !currentStrokeRef.current) return;

    isDrawingRef.current = false;
    const stroke = currentStrokeRef.current;
    if (stroke.points.length > 0) strokesRef.current.push(stroke);
    activeStrokesRef.current.delete('local');
    onDrawEnd?.({ stroke });
    currentStrokeRef.current = null;
    needsRedrawRef.current   = true;
  }, [onDrawEnd]);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const delta    = e.deltaY < 0 ? 1.1 : 0.9;
    const { panX, panY, scale } = viewportRef.current;
    const newScale = clampScale(scale * delta);
    const ratio    = newScale / scale;

    viewportRef.current = {
      scale: newScale,
      panX: mouseX - (mouseX - panX) * ratio,
      panY: mouseY - (mouseY - panY) * ratio,
    };
    needsRedrawRef.current = true;
  }, []);

  const applyRemoteDrawStart = useCallback((userId, x, y, rc, rs, rt) => {
    activeStrokesRef.current.set(userId, { points: [{ x, y }], color: rc, size: rs, tool: rt });
    needsRedrawRef.current = true;
  }, []);

  const applyRemoteDrawMove = useCallback((userId, x, y) => {
    const s = activeStrokesRef.current.get(userId);
    if (s) { s.points.push({ x, y }); needsRedrawRef.current = true; }
  }, []);

  const applyRemoteDrawEnd = useCallback((userId, stroke) => {
    activeStrokesRef.current.delete(userId);
    if (stroke?.points?.length > 0) strokesRef.current.push(stroke);
    needsRedrawRef.current = true;
  }, []);

  const loadStrokes = useCallback((strokes) => {
    strokesRef.current = strokes || [];
    needsRedrawRef.current = true;
  }, []);

  const clearCanvas = useCallback(() => {
    strokesRef.current = [];
    activeStrokesRef.current.clear();
    needsRedrawRef.current = true;
  }, []);

  return {
    canvasRef,
    handlePointerDown, handlePointerMove, handlePointerUp, handleWheel,
    applyRemoteDrawStart, applyRemoteDrawMove, applyRemoteDrawEnd,
    loadStrokes, clearCanvas,
    getViewport, requestRedraw,
    spaceDownRef, isPanningRef,
  };
}
