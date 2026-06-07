import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Zap, Users, Palette, Sun, Moon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useTheme } from '../context/ThemeContext';

function FeatureCard({ icon: Icon, title, desc, color }) {
  return (
    <div className="glass rounded-2xl p-5 flex gap-4 items-start">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}22` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { isDark, toggle } = useTheme();
  const [roomInput, setRoomInput] = useState('');

  const createRoom = () => navigate(`/room/${uuidv4().split('-')[0]}`);

  const joinRoom = (e) => {
    e.preventDefault();
    const id = roomInput.trim().replace(/\//g, '').slice(0, 32);
    if (id) navigate(`/room/${id}`);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-auto"
      style={{ background: 'var(--bg-app)' }}
    >
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-vibe-purple/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0  w-96 h-96 bg-vibe-pink/10  rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-vibe-blue/10  rounded-full blur-3xl" />
      </div>

      {/* Theme toggle — top right */}
      <button
        onClick={toggle}
        title={isDark ? 'Light mode' : 'Dark mode'}
        className="fixed top-4 right-4 z-20 tool-btn glass rounded-full w-9 h-9"
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="relative z-10 w-full max-w-lg">
        {/* Hero */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass text-xs font-semibold mb-6"
            style={{ color: '#06D6A0' }}
          >
            <span className="w-1.5 h-1.5 bg-vibe-green rounded-full animate-pulse" />
            Live collaboration
          </div>
          <h1 className="text-6xl font-display font-bold mb-4 leading-tight" style={{ color: 'var(--text-primary)' }}>
            Vibe<span className="bg-gradient-to-r from-vibe-pink to-vibe-purple bg-clip-text text-transparent">Canvas</span>
          </h1>
          <p className="text-lg max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Draw, drop stickies, and vibe together in real time — no sign-up needed.
          </p>
        </div>

        {/* CTA card */}
        <div className="glass-dark rounded-2xl p-6 shadow-2xl mb-6">
          <button onClick={createRoom} className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base mb-4">
            <Sparkles size={18} /> Create a new room <ArrowRight size={18} />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ background: 'var(--divider)' }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or join existing</span>
            <div className="flex-1 h-px" style={{ background: 'var(--divider)' }} />
          </div>

          <form onSubmit={joinRoom} className="flex gap-2">
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="Enter room ID…"
              className="themed-input flex-1"
            />
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm">Join</button>
          </form>
        </div>

        {/* Feature cards */}
        <div className="flex flex-col gap-3">
          <FeatureCard icon={Zap}     title="<50ms latency"    color="#FFBE0B" desc="Every stroke and cursor move syncs instantly with WebSocket broadcasting." />
          <FeatureCard icon={Users}   title="Expressive cursors" color="#3A86FF" desc="See everyone's name, color, and emoji reactions live on the canvas." />
          <FeatureCard icon={Palette} title="Stickies + images"  color="#FF006E" desc="Drop sticky notes with reaction stamps or embed images from URL or your files." />
        </div>

        <p className="text-center text-xs mt-8" style={{ color: 'var(--text-muted)' }}>
          Rooms stay alive for 30 minutes after the last person leaves.
        </p>
      </div>
    </div>
  );
}
