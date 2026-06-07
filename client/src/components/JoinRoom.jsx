import { useState } from 'react';
import { Sparkles, Sun, Moon } from 'lucide-react';
import { USER_COLORS } from '../utils/colorUtils';
import { useTheme } from '../context/ThemeContext';

const RANDOM_NAMES = ['PixelKing','NeonDrip','VoidWalker','ChromeGhost','FrostByte','GlitchMob','NovaMind','QuantumKid'];

export default function JoinRoom({ roomId, onJoin }) {
  const { isDark, toggle } = useTheme();
  const [name,  setName]  = useState(RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)]);
  const [color, setColor] = useState(USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)]);

  const handleSubmit = (e) => { e.preventDefault(); if (name.trim()) onJoin(name.trim(), color); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'var(--bg-app)' }}>
      {/* Ambient glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-vibe-purple/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-vibe-pink/10  rounded-full blur-3xl" />
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggle}
        title={isDark ? 'Light mode' : 'Dark mode'}
        className="fixed top-4 right-4 z-20 tool-btn glass rounded-full w-9 h-9"
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="text-4xl">🎨</span>
            <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-vibe-pink via-vibe-purple to-vibe-blue bg-clip-text text-transparent">
              VibeCanvas
            </h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Real-time collab for the moment</p>
        </div>

        {/* Room badge */}
        <div className="flex items-center justify-center mb-6">
          <div className="px-4 py-1.5 rounded-full glass text-sm font-medium">
            <span style={{ color: 'var(--text-secondary)' }}>Room </span>
            <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{roomId}</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="glass-dark rounded-2xl p-6 shadow-2xl">
          <div className="mb-5">
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Your name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              className="themed-input"
              placeholder="Enter your name…"
              autoFocus
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Your color
            </label>
            <div className="flex gap-2 flex-wrap">
              {USER_COLORS.map((c) => (
                <button
                  key={c} type="button"
                  className={`color-swatch ${color === c ? 'selected' : ''}`}
                  style={{ backgroundColor: c, width: 28, height: 28 }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          {/* Cursor preview */}
          <div className="mb-6 flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--tool-hover)' }}>
            <div className="flex items-center gap-1.5">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path d="M4 2L16 10L10 11L7 18L4 2Z" fill={color} stroke="white" strokeWidth="1.5" />
              </svg>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: color }}>
                {name || '…'}
              </span>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>← your cursor</span>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Sparkles size={16} /> Join Canvas
          </button>
        </form>

        <p className="text-center text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
          Share this URL to invite others instantly
        </p>
      </div>
    </div>
  );
}
