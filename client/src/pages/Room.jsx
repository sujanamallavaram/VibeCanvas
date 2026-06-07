import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { Home, Copy, Check, Sun, Moon } from 'lucide-react';

import { useSocket }  from '../hooks/useSocket';
import { useCanvas }  from '../hooks/useCanvas';
import { useCursors } from '../hooks/useCursors';
import { useTheme }   from '../context/ThemeContext';

import Canvas           from '../components/Canvas';
import Toolbar          from '../components/Toolbar';
import LiveCursors      from '../components/LiveCursors';
import StickyNoteLayer  from '../components/StickyNoteLayer';
import ImageLayer       from '../components/ImageLayer';
import EmojiReactions   from '../components/EmojiReaction';
import ConnectionStatus from '../components/ConnectionStatus';
import JoinRoom         from '../components/JoinRoom';

import { screenToWorld } from '../utils/canvasUtils';
import { STICKY_COLORS } from '../utils/colorUtils';

const THROTTLE_CURSOR_MS = 33;

export default function Room() {
  const { roomId } = useParams();
  const { emit, on, off, status, getSocket } = useSocket();
  const { isDark, toggle: toggleTheme } = useTheme();

  const [myId,    setMyId]    = useState(null);
  const [myName,  setMyName]  = useState('');
  const [myColor, setMyColor] = useState('#FF006E');
  const [joined,  setJoined]  = useState(false);

  const [users,       setUsers]       = useState({});
  const [stickyNotes, setStickyNotes] = useState([]);
  const [images,      setImages]      = useState([]);
  const [reactions,   setReactions]   = useState([]);

  const [tool,        setTool]        = useState('pen');
  const [color,       setColor]       = useState('#FF006E');
  const [brushSize,   setBrushSize]   = useState(4);
  const [stickyColor, setStickyColor] = useState(STICKY_COLORS[0].bg);
  const [viewport,    setViewport]    = useState({ panX: 0, panY: 0, scale: 1 });
  const [copied,      setCopied]      = useState(false);

  const cursorThrottleRef = useRef(0);
  const { cursors, updateCursor, removeCursor } = useCursors(users);

  const handleDrawStart = useCallback((d) => emit('draw-start', d), [emit]);
  const handleDrawMove  = useCallback((d) => emit('draw-move',  d), [emit]);
  const handleDrawEnd   = useCallback((d) => emit('draw-end',   d), [emit]);

  const {
    canvasRef,
    handlePointerDown,
    handlePointerMove: rawPointerMove,
    handlePointerUp,
    handleWheel,
    applyRemoteDrawStart,
    applyRemoteDrawMove,
    applyRemoteDrawEnd,
    loadStrokes,
    getViewport,
    spaceDownRef,
    isPanningRef,
  } = useCanvas({
    onDrawStart: handleDrawStart,
    onDrawMove:  handleDrawMove,
    onDrawEnd:   handleDrawEnd,
    tool, color, size: brushSize,
    isDark,
  });

  // Intercept pointer move to also send cursor position
  const handlePointerMove = useCallback((e) => {
    rawPointerMove(e);
    const canvas = canvasRef.current;
    if (!canvas || !joined) return;
    const now = Date.now();
    if (now - cursorThrottleRef.current < THROTTLE_CURSOR_MS) return;
    cursorThrottleRef.current = now;
    const rect  = canvas.getBoundingClientRect();
    const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, getViewport());
    emit('cursor-move', { x: world.x, y: world.y });
  }, [rawPointerMove, canvasRef, joined, emit, getViewport]);

  // Sync viewport ref → React state for overlay layers
  useEffect(() => {
    let id;
    const sync = () => {
      const vp = getViewport();
      setViewport((prev) =>
        prev.panX !== vp.panX || prev.panY !== vp.panY || prev.scale !== vp.scale
          ? { ...vp } : prev
      );
      id = requestAnimationFrame(sync);
    };
    id = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(id);
  }, [getViewport]);

  const handleJoin = useCallback((name, col) => {
    setMyName(name); setMyColor(col); setJoined(true);
    emit('join-room', { roomId, userName: name, userColor: col });
  }, [emit, roomId]);

  // Re-join after socket reconnects
  useEffect(() => {
    if (!joined || status !== 'connected') return;
    const socket = getSocket();
    if (!socket) return;
    const onReconnect = () => emit('join-room', { roomId, userName: myName, userColor: myColor });
    socket.on('reconnect', onReconnect);
    return () => socket.off('reconnect', onReconnect);
  }, [joined, status, emit, roomId, myName, myColor, getSocket]);

  // Socket event listeners
  useEffect(() => {
    if (!joined) return;

    on('room-joined', ({ roomState, userId }) => {
      setMyId(userId);
      const m = {};
      roomState.users.forEach((u) => { m[u.id] = u; });
      setUsers(m);
      loadStrokes(roomState.canvasStrokes);
      setStickyNotes(roomState.stickyNotes);
      setImages(roomState.images);
    });
    on('user-joined',  ({ user })        => setUsers((p) => ({ ...p, [user.id]: user })));
    on('user-left',    ({ userId })       => {
      setUsers((p) => { const n = { ...p }; delete n[userId]; return n; });
      removeCursor(userId);
    });
    on('remote-draw-start', ({ userId, x, y, color: c, size: s, tool: t }) =>
      applyRemoteDrawStart(userId, x, y, c, s, t));
    on('remote-draw-move',  ({ userId, x, y }) => applyRemoteDrawMove(userId, x, y));
    on('remote-draw-end',   ({ userId, stroke }) => applyRemoteDrawEnd(userId, stroke));
    on('remote-cursor-move',({ userId, x, y, emoji }) => updateCursor(userId, x, y, emoji));
    on('remote-sticky-note-add',      ({ note })                  => setStickyNotes((p) => [...p, note]));
    on('remote-sticky-note-move',     ({ id, x, y })              => setStickyNotes((p) => p.map((n) => n.id === id ? { ...n, x, y } : n)));
    on('remote-sticky-note-text',     ({ id, text })              => setStickyNotes((p) => p.map((n) => n.id === id ? { ...n, text } : n)));
    on('remote-sticky-note-reaction', ({ noteId, reactions: r })  => setStickyNotes((p) => p.map((n) => n.id === noteId ? { ...n, reactions: r } : n)));
    on('remote-image-add', ({ image }) => setImages((p) => [...p, image]));
    on('remote-emoji', ({ userId, emoji, x, y }) => {
      const id = uuidv4();
      setReactions((p) => [...p, { id, emoji, x, y }]);
      setTimeout(() => setReactions((p) => p.filter((r) => r.id !== id)), 1600);
      updateCursor(userId, x, y, emoji);
    });

    return () => {
      ['room-joined','user-joined','user-left','remote-draw-start','remote-draw-move',
       'remote-draw-end','remote-cursor-move','remote-sticky-note-add','remote-sticky-note-move',
       'remote-sticky-note-text','remote-sticky-note-reaction','remote-image-add','remote-emoji',
      ].forEach(off);
    };
  }, [joined, on, off, loadStrokes, updateCursor, removeCursor,
      applyRemoteDrawStart, applyRemoteDrawMove, applyRemoteDrawEnd]);

  // Canvas click — place sticky note
  const handleCanvasClick = useCallback((e) => {
    if (tool !== 'sticky') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect  = canvas.getBoundingClientRect();
    const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top, getViewport());
    const note  = { id: uuidv4(), x: world.x, y: world.y, text: '', color: stickyColor, reactions: {}, authorName: myName, createdBy: myId };
    setStickyNotes((p) => [...p, note]);
    emit('sticky-note-add', note);
    setTool('pen');
  }, [tool, canvasRef, getViewport, stickyColor, myName, myId, emit]);

  const handleStickyMove  = useCallback((id, x, y)   => { setStickyNotes((p) => p.map((n) => n.id === id ? { ...n, x, y } : n)); emit('sticky-note-move', { id, x, y }); }, [emit]);
  const handleStickyText  = useCallback((id, text)    => { setStickyNotes((p) => p.map((n) => n.id === id ? { ...n, text } : n)); emit('sticky-note-text', { id, text }); }, [emit]);
  const handleStickyReact = useCallback((noteId, reaction) => {
    setStickyNotes((p) => p.map((n) => {
      if (n.id !== noteId) return n;
      const r = { ...n.reactions }; r[reaction] = (r[reaction] || 0) + 1;
      return { ...n, reactions: r };
    }));
    emit('sticky-note-reaction', { noteId, reaction });
  }, [emit]);

  const handleAddImage = useCallback(({ src }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const vp    = getViewport();
    const world = screenToWorld(canvas.clientWidth / 2, canvas.clientHeight / 2, vp);
    const img   = new window.Image();
    img.onload = () => {
      const ratio = Math.min(400 / img.naturalWidth, 400 / img.naturalHeight, 1);
      const image = { id: uuidv4(), x: world.x - (img.naturalWidth * ratio) / 2, y: world.y - (img.naturalHeight * ratio) / 2, width: img.naturalWidth * ratio, height: img.naturalHeight * ratio, src };
      setImages((p) => [...p, image]);
      emit('image-add', image);
    };
    img.src = src;
    setTool('pen');
  }, [canvasRef, getViewport, emit]);

  const handleImageMove = useCallback((id, x, y) =>
    setImages((p) => p.map((i) => i.id === id ? { ...i, x, y } : i)), []);

  const handleEmojiReact = useCallback((emoji) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const world = screenToWorld(canvas.clientWidth / 2, canvas.clientHeight / 2, getViewport());
    const id    = uuidv4();
    setReactions((p) => [...p, { id, emoji, x: world.x, y: world.y }]);
    setTimeout(() => setReactions((p) => p.filter((r) => r.id !== id)), 1600);
    emit('emit-emoji',   { emoji, x: world.x, y: world.y });
    emit('cursor-move',  { x: world.x, y: world.y, emoji });
  }, [canvasRef, getViewport, emit]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const setZoom = useCallback((fn) => {
    const vp       = getViewport();
    const newScale = typeof fn === 'function' ? fn(vp.scale) : fn;
    const canvas   = canvasRef.current;
    if (!canvas) return;
    const ratio = newScale / vp.scale;
    vp.scale = newScale;
    vp.panX  = canvas.clientWidth  / 2 - (canvas.clientWidth  / 2 - vp.panX) * ratio;
    vp.panY  = canvas.clientHeight / 2 - (canvas.clientHeight / 2 - vp.panY) * ratio;
  }, [getViewport, canvasRef]);

  const memberList = Object.values(users);

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: 'var(--bg-app)' }}>

      {/* Canvas */}
      <div className="absolute inset-0" onClick={handleCanvasClick}>
        <Canvas
          canvasRef={canvasRef} tool={tool}
          spaceDownRef={spaceDownRef} isPanningRef={isPanningRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onWheel={handleWheel}
        />
      </div>

      <ImageLayer    images={images}      viewport={viewport} onMove={handleImageMove} />
      <StickyNoteLayer
        notes={stickyNotes} viewport={viewport} myId={myId}
        onMove={handleStickyMove} onTextChange={handleStickyText} onReact={handleStickyReact}
      />
      <LiveCursors   cursors={cursors}    viewport={viewport} />
      <EmojiReactions reactions={reactions} viewport={viewport} />

      <Toolbar
        tool={tool} setTool={setTool}
        color={color} setColor={setColor}
        brushSize={brushSize} setBrushSize={setBrushSize}
        stickyColor={stickyColor} setStickyColor={setStickyColor}
        onAddImage={handleAddImage} onEmoji={handleEmojiReact}
        zoom={viewport.scale} setZoom={setZoom}
      />

      {/* ── Top bar ───────────────────────────────── */}
      <div className="absolute top-4 left-0 right-0 flex items-center justify-between px-4 z-20 pointer-events-none">

        {/* Left */}
        <div className="pointer-events-auto">
          <Link to="/" className="btn-ghost flex items-center gap-1.5 text-sm">
            <Home size={15} /> Home
          </Link>
        </div>

        {/* Centre — room badge */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="glass-dark rounded-full px-4 py-1.5 flex items-center gap-2">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Room</span>
            <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{roomId}</span>
            <button onClick={copyLink} title="Copy link" className="ml-1 transition-colors" style={{ color: 'var(--text-muted)' }}>
              {copied
                ? <Check size={13} className="text-vibe-green" />
                : <Copy  size={13} />}
            </button>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* User avatars */}
          <div className="flex items-center gap-1">
            {memberList.slice(0, 6).map((u) => (
              <div
                key={u.id} title={u.name}
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow border-2"
                style={{ backgroundColor: u.color, borderColor: 'var(--bg-app)', color: '#fff' }}
              >
                {u.name[0]?.toUpperCase()}
              </div>
            ))}
            {memberList.length > 6 && (
              <div className="w-7 h-7 rounded-full glass flex items-center justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                +{memberList.length - 6}
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="tool-btn glass rounded-full w-8 h-8"
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <ConnectionStatus status={status} />
        </div>
      </div>

      {/* Sticky hint */}
      {tool === 'sticky' && (
        <div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 glass-dark rounded-full
                     px-5 py-2.5 text-sm animate-fade-in pointer-events-none"
          style={{ color: 'var(--text-secondary)' }}
        >
          🗒 Click anywhere to place a sticky note
        </div>
      )}

      {/* Zoom indicator */}
      <div
        className="absolute bottom-4 right-4 z-20 glass-dark rounded-xl px-3 py-1.5 text-xs font-mono"
        style={{ color: 'var(--text-muted)' }}
      >
        {Math.round(viewport.scale * 100)}%
      </div>

      {/* Join modal — rendered on top so canvas mounts immediately */}
      {!joined && <JoinRoom roomId={roomId} onJoin={handleJoin} />}
    </div>
  );
}
