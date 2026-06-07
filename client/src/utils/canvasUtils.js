export const CANVAS_BG_LIGHT = '#FFFFFF';
export const CANVAS_BG_DARK  = '#1A1A2E';

export function getCanvasBg(isDark) {
  return isDark ? CANVAS_BG_DARK : CANVAS_BG_LIGHT;
}

export function setupHiDPICanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = Math.round(width  * dpr);
  canvas.height = Math.round(height * dpr);
  // Let Tailwind w-full/h-full control CSS size — don't set inline style
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return ctx;
}

export function screenToWorld(screenX, screenY, viewport) {
  return {
    x: (screenX - viewport.panX) / viewport.scale,
    y: (screenY - viewport.panY) / viewport.scale,
  };
}

export function worldToScreen(worldX, worldY, viewport) {
  return {
    x: worldX * viewport.scale + viewport.panX,
    y: worldY * viewport.scale + viewport.panY,
  };
}

/** canvasBg is only used for the eraser (paints over strokes with bg color). */
export function drawStroke(ctx, stroke, viewport, canvasBg = CANVAS_BG_LIGHT) {
  if (!stroke.points || stroke.points.length === 0) return;

  const isEraser = stroke.tool === 'eraser';
  const pts = stroke.points;
  const toScreen = (p) => worldToScreen(p.x, p.y, viewport);

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = isEraser ? canvasBg : stroke.color;
  ctx.fillStyle   = isEraser ? canvasBg : stroke.color;
  ctx.lineWidth   = stroke.size * viewport.scale;
  ctx.lineCap     = 'round';
  ctx.lineJoin    = 'round';

  if (pts.length === 1) {
    const sp = toScreen(pts[0]);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, (stroke.size * viewport.scale) / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    const sp0 = toScreen(pts[0]);
    ctx.moveTo(sp0.x, sp0.y);
    for (let i = 1; i < pts.length - 1; i++) {
      const sp1 = toScreen(pts[i]);
      const sp2 = toScreen(pts[i + 1]);
      ctx.quadraticCurveTo(sp1.x, sp1.y, (sp1.x + sp2.x) / 2, (sp1.y + sp2.y) / 2);
    }
    const spLast = toScreen(pts[pts.length - 1]);
    ctx.lineTo(spLast.x, spLast.y);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawGrid(ctx, width, height, viewport, isDark = false) {
  const { panX, panY, scale } = viewport;
  const gridSize = 40 * scale;
  const offsetX = ((panX % gridSize) + gridSize) % gridSize;
  const offsetY = ((panY % gridSize) + gridSize) % gridSize;

  ctx.save();
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.14)';
  const dotR = 0.9;
  for (let x = offsetX; x < width; x += gridSize) {
    for (let y = offsetY; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function clampScale(scale) {
  return Math.min(Math.max(scale, 0.1), 8);
}
