const roomManager = require('../utils/roomManager');

function setupSocketController(io) {
  io.on('connection', (socket) => {
    console.log(`[connect] ${socket.id}`);

    socket.on('join-room', ({ roomId, userName, userColor }) => {
      if (!roomId || !userName) {
        socket.emit('error', { message: 'roomId and userName are required' });
        return;
      }

      const { room, user } = roomManager.addUser(roomId, socket.id, {
        name: userName.trim().slice(0, 24),
        color: userColor || '#FF006E',
      });

      socket.join(roomId);

      const state = roomManager.getRoomState(roomId);
      socket.emit('room-joined', {
        roomState: state,
        userId: socket.id,
        user,
      });

      socket.to(roomId).emit('user-joined', { user });

      console.log(`[join] ${userName} -> room ${roomId} (${room.users.size} users)`);
    });

    socket.on('draw-start', ({ x, y, color, size, tool }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit('remote-draw-start', {
        userId: socket.id,
        x, y, color, size, tool,
      });
    });

    socket.on('draw-move', ({ x, y }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit('remote-draw-move', {
        userId: socket.id,
        x, y,
      });
    });

    socket.on('draw-end', ({ stroke }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      if (stroke && stroke.points && stroke.points.length > 0) {
        roomManager.addStroke(roomId, { ...stroke, userId: socket.id });
      }
      socket.to(roomId).emit('remote-draw-end', { userId: socket.id, stroke });
    });

    socket.on('cursor-move', ({ x, y, emoji }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      roomManager.updateCursor(socket.id, x, y);
      socket.to(roomId).emit('remote-cursor-move', {
        userId: socket.id,
        x, y, emoji: emoji || null,
      });
    });

    socket.on('sticky-note-add', (note) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId || !note || !note.id) return;
      note.createdBy = socket.id;
      note.reactions = note.reactions || {};
      roomManager.addStickyNote(roomId, note);
      socket.to(roomId).emit('remote-sticky-note-add', { note });
    });

    socket.on('sticky-note-move', ({ id, x, y }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      const updated = roomManager.updateStickyNote(roomId, id, { x, y });
      if (updated) {
        socket.to(roomId).emit('remote-sticky-note-move', { id, x, y });
      }
    });

    socket.on('sticky-note-text', ({ id, text }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      const updated = roomManager.updateStickyNote(roomId, id, { text });
      if (updated) {
        socket.to(roomId).emit('remote-sticky-note-text', { id, text });
      }
    });

    socket.on('sticky-note-reaction', ({ noteId, reaction }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      const updated = roomManager.reactToNote(roomId, noteId, reaction);
      if (updated) {
        io.to(roomId).emit('remote-sticky-note-reaction', {
          noteId,
          reaction,
          reactions: updated.reactions,
        });
      }
    });

    socket.on('image-add', (image) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId || !image || !image.id) return;
      image.addedBy = socket.id;
      roomManager.addImage(roomId, image);
      socket.to(roomId).emit('remote-image-add', { image });
    });

    socket.on('emit-emoji', ({ emoji, x, y }) => {
      const roomId = roomManager.getRoomId(socket.id);
      if (!roomId) return;
      socket.to(roomId).emit('remote-emoji', {
        userId: socket.id,
        emoji, x, y,
      });
    });

    socket.on('disconnect', () => {
      const result = roomManager.removeUser(socket.id);
      if (result) {
        const { roomId, user } = result;
        io.to(roomId).emit('user-left', {
          userId: socket.id,
          userName: user?.name,
        });
        console.log(`[disconnect] ${user?.name || socket.id} left room ${roomId}`);
      } else {
        console.log(`[disconnect] ${socket.id} (not in any room)`);
      }
    });
  });
}

module.exports = { setupSocketController };
