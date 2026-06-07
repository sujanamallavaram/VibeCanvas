import { worldToScreen } from '../utils/canvasUtils';

export default function LiveCursors({ cursors, viewport }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Object.entries(cursors).map(([userId, cursor]) => {
        const screen = worldToScreen(cursor.x, cursor.y, viewport);
        return (
          <div
            key={userId}
            className="absolute transition-none"
            style={{
              transform: `translate(${screen.x}px, ${screen.y}px)`,
              willChange: 'transform',
            }}
          >
            {/* SVG cursor */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              style={{ filter: `drop-shadow(0 1px 3px rgba(0,0,0,0.5))` }}
            >
              <path
                d="M4 2L16 10L10 11L7 18L4 2Z"
                fill={cursor.color}
                stroke="white"
                strokeWidth="1.5"
              />
            </svg>

            {/* Name tag */}
            <div
              className="absolute top-4 left-3 px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap shadow-lg"
              style={{
                backgroundColor: cursor.color,
                color: '#fff',
                textShadow: '0 1px 2px rgba(0,0,0,0.4)',
                fontSize: '11px',
              }}
            >
              {cursor.emoji && <span className="mr-1">{cursor.emoji}</span>}
              {cursor.name}
            </div>
          </div>
        );
      })}
    </div>
  );
}
