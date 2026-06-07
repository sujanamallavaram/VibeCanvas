import { useState, useRef } from 'react';
import { Pen, Eraser, StickyNote, Image, Hand, ZoomIn, ZoomOut } from 'lucide-react';
import { BRUSH_COLORS, STICKY_COLORS } from '../utils/colorUtils';

const QUICK_EMOJIS = ['🔥', '💯', '💀', '👍', '😂', '🤯', '✨', '👀'];
const BRUSH_SIZES  = [2, 4, 8, 14, 22];

export default function Toolbar({
  tool, setTool,
  color, setColor,
  brushSize, setBrushSize,
  onAddImage, onEmoji,
  stickyColor, setStickyColor,
  zoom, setZoom,
}) {
  const [showColors,     setShowColors]     = useState(false);
  const [showSizes,      setShowSizes]      = useState(false);
  const [showEmojis,     setShowEmojis]     = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [imageUrl,       setImageUrl]       = useState('');
  const fileInputRef = useRef(null);

  const tools = [
    { id: 'pen',    icon: Pen,       label: 'Draw'   },
    { id: 'eraser', icon: Eraser,    label: 'Erase'  },
    { id: 'sticky', icon: StickyNote,label: 'Sticky' },
    { id: 'image',  icon: Image,     label: 'Image'  },
    { id: 'pan',    icon: Hand,      label: 'Pan'    },
  ];

  const handleToolClick = (id) => {
    if (id === 'image') { setShowImageInput((v) => !v); setTool('image'); return; }
    setShowImageInput(false);
    setTool(id);
  };

  const handleImageUrlSubmit = (e) => {
    e.preventDefault();
    if (imageUrl.trim()) {
      onAddImage?.({ src: imageUrl.trim() });
      setImageUrl('');
      setShowImageInput(false);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0] || e.target.files?.[0];
    if (file?.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => onAddImage?.({ src: ev.target.result });
      reader.readAsDataURL(file);
    }
    setShowImageInput(false);
  };

  const labelCls = 'text-[10px] font-semibold tracking-wider mb-2 block';

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">

      {/* ── Main tool panel ─────────────────────── */}
      <div className="glass-dark rounded-2xl p-2 flex flex-col gap-1 shadow-2xl">
        {tools.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            title={label}
            className={tool === id ? 'tool-btn-active' : 'tool-btn'}
            onClick={() => handleToolClick(id)}
          >
            <Icon size={18} />
          </button>
        ))}

        <div className="themed-divider" />

        {/* Color swatch */}
        <button
          title="Colors"
          className="tool-btn relative"
          onClick={() => { setShowColors((v) => !v); setShowSizes(false); }}
        >
          <span
            className="w-5 h-5 rounded-full block"
            style={{ backgroundColor: color, border: '2px solid var(--border)' }}
          />
        </button>

        {/* Brush size */}
        <button
          title="Brush size"
          className="tool-btn"
          onClick={() => { setShowSizes((v) => !v); setShowColors(false); }}
        >
          <span
            className="rounded-full block"
            style={{
              width:  Math.min(brushSize, 14),
              height: Math.min(brushSize, 14),
              background: 'var(--text-primary)',
            }}
          />
        </button>

        <div className="themed-divider" />

        {/* Emoji */}
        <button
          title="Emoji reaction"
          className="tool-btn text-lg"
          onClick={() => setShowEmojis((v) => !v)}
        >
          ✨
        </button>

        <div className="themed-divider" />

        <button title="Zoom in"  className="tool-btn" onClick={() => setZoom((z) => Math.min(z * 1.2, 8))}>
          <ZoomIn  size={16} />
        </button>
        <button title="Zoom out" className="tool-btn" onClick={() => setZoom((z) => Math.max(z / 1.2, 0.1))}>
          <ZoomOut size={16} />
        </button>
      </div>

      {/* ── Color palette popout ─────────────────── */}
      {showColors && (
        <div className="glass-dark rounded-2xl p-3 shadow-2xl animate-slide-in">
          <p className={labelCls} style={{ color: 'var(--text-muted)' }}>BRUSH</p>
          <div className="grid grid-cols-5 gap-1.5">
            {BRUSH_COLORS.map((c) => (
              <button
                key={c}
                className={`color-swatch ${color === c ? 'selected' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => { setColor(c); setShowColors(false); }}
              />
            ))}
          </div>
          <p className={labelCls + ' mt-3'} style={{ color: 'var(--text-muted)' }}>STICKY</p>
          <div className="grid grid-cols-3 gap-1.5">
            {STICKY_COLORS.map(({ bg }) => (
              <button
                key={bg}
                className={`color-swatch ${stickyColor === bg ? 'selected' : ''}`}
                style={{ backgroundColor: bg, borderRadius: 6 }}
                onClick={() => { setStickyColor(bg); setShowColors(false); }}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Brush size popout ────────────────────── */}
      {showSizes && (
        <div className="glass-dark rounded-2xl p-3 shadow-2xl animate-slide-in">
          <p className={labelCls} style={{ color: 'var(--text-muted)' }}>SIZE</p>
          <div className="flex flex-col items-center gap-2">
            {BRUSH_SIZES.map((s) => (
              <button
                key={s}
                className="flex items-center justify-center w-9 h-9 rounded-xl transition-all"
                style={{ background: brushSize === s ? 'var(--tool-active)' : 'transparent' }}
                onMouseEnter={(e) => { if (brushSize !== s) e.currentTarget.style.background = 'var(--tool-hover)'; }}
                onMouseLeave={(e) => { if (brushSize !== s) e.currentTarget.style.background = 'transparent'; }}
                onClick={() => { setBrushSize(s); setShowSizes(false); }}
              >
                <span
                  className="rounded-full"
                  style={{
                    width:  Math.min(s * 1.2, 22),
                    height: Math.min(s * 1.2, 22),
                    background: 'var(--text-primary)',
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Emoji popout ─────────────────────────── */}
      {showEmojis && (
        <div className="glass-dark rounded-2xl p-3 shadow-2xl animate-slide-in">
          <p className={labelCls} style={{ color: 'var(--text-muted)' }}>REACT</p>
          <div className="grid grid-cols-4 gap-1">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                className="tool-btn text-xl w-9 h-9"
                onClick={() => { onEmoji?.(emoji); setShowEmojis(false); }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Image popout ─────────────────────────── */}
      {showImageInput && (
        <div className="glass-dark rounded-2xl p-3 shadow-2xl animate-slide-in w-56">
          <p className={labelCls} style={{ color: 'var(--text-muted)' }}>ADD IMAGE</p>
          <form onSubmit={handleImageUrlSubmit} className="flex flex-col gap-2">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste image URL…"
              className="themed-input"
              autoFocus
            />
            <button type="submit" className="btn-primary text-xs py-1.5">Embed</button>
          </form>
          <div
            className="mt-2 rounded-xl p-3 text-center text-xs cursor-pointer transition-colors"
            style={{
              border: '2px dashed var(--border)',
              color: 'var(--text-muted)',
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            Drop file or click
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileDrop} />
          </div>
        </div>
      )}
    </div>
  );
}
