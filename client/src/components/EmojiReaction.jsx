import { useState, useEffect } from 'react';
import { worldToScreen } from '../utils/canvasUtils';

function EmojiParticle({ emoji, x, y }) {
  return (
    <div
      className="absolute pointer-events-none select-none animate-float-up text-3xl"
      style={{ left: x - 16, top: y - 16, zIndex: 100 }}
    >
      {emoji}
    </div>
  );
}

export default function EmojiReactions({ reactions, viewport }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {reactions.map((r) => {
        const screen = worldToScreen(r.x, r.y, viewport);
        return (
          <EmojiParticle key={r.id} emoji={r.emoji} x={screen.x} y={screen.y} />
        );
      })}
    </div>
  );
}
