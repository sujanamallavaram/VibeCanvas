import StickyNote from './StickyNote';

export default function StickyNoteLayer({
  notes,
  viewport,
  myId,
  onMove,
  onTextChange,
  onReact,
}) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {notes.map((note) => (
        <div key={note.id} className="pointer-events-auto">
          <StickyNote
            note={note}
            viewport={viewport}
            isOwn={note.createdBy === myId}
            onMove={onMove}
            onTextChange={onTextChange}
            onReact={onReact}
          />
        </div>
      ))}
    </div>
  );
}
