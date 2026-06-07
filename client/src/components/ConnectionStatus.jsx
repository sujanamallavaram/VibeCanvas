export default function ConnectionStatus({ status }) {
  const configs = {
    connected:    { dot: 'bg-vibe-green', text: 'Connected',        pulse: false },
    connecting:   { dot: 'bg-vibe-yellow',text: 'Connecting…',      pulse: true  },
    disconnected: { dot: 'bg-gray-400',   text: 'Disconnected',     pulse: false },
    error:        { dot: 'bg-red-500',    text: 'Connection error', pulse: true  },
  };
  const cfg = configs[status] || configs.disconnected;

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-medium"
      style={{ color: 'var(--text-secondary)' }}
    >
      <span className="relative flex h-2 w-2">
        {cfg.pulse && (
          <span className={`${cfg.dot} animate-ping absolute inline-flex h-full w-full rounded-full opacity-75`} />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${cfg.dot}`} />
      </span>
      {cfg.text}
    </div>
  );
}
