class RoomManager {
  constructor() {
    this.rooms = new Map();
    this.socketToRoom = new Map();
  }

  getOrCreateRoom(roomId) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, {
        id: roomId,
        users: new Map(),
        canvasStrokes: [],
        stickyNotes: new Map(),
        images: new Map(),
        createdAt: Date.now(),
      });
    }
    return this.rooms.get(roomId);
  }

  addUser(roomId, socketId, userData) {
    const room = this.getOrCreateRoom(roomId);
    const user = {
      id: socketId,
      name: userData.name,
      color: userData.color,
      cursor: { x: 0, y: 0 },
      joinedAt: Date.now(),
    };
    room.users.set(socketId, user);
    this.socketToRoom.set(socketId, roomId);
    return { room, user };
  }

  removeUser(socketId) {
    const roomId = this.socketToRoom.get(socketId);
    if (!roomId) return null;

    const room = this.rooms.get(roomId);
    if (!room) return null;

    const user = room.users.get(socketId);
    room.users.delete(socketId);
    this.socketToRoom.delete(socketId);

    if (room.users.size === 0) {
      setTimeout(() => {
        const r = this.rooms.get(roomId);
        if (r && r.users.size === 0) {
          this.rooms.delete(roomId);
        }
      }, 30 * 60 * 1000);
    }

    return { roomId, room, user };
  }

  getRoomBySocket(socketId) {
    const roomId = this.socketToRoom.get(socketId);
    return roomId ? this.rooms.get(roomId) : null;
  }

  addStroke(roomId, stroke) {
    const room = this.rooms.get(roomId);
    if (room) room.canvasStrokes.push(stroke);
  }

  addStickyNote(roomId, note) {
    const room = this.rooms.get(roomId);
    if (room) room.stickyNotes.set(note.id, note);
  }

  updateStickyNote(roomId, noteId, updates) {
    const room = this.rooms.get(roomId);
    if (!room || !room.stickyNotes.has(noteId)) return null;
    const note = { ...room.stickyNotes.get(noteId), ...updates };
    room.stickyNotes.set(noteId, note);
    return note;
  }

  reactToNote(roomId, noteId, reaction) {
    const room = this.rooms.get(roomId);
    if (!room || !room.stickyNotes.has(noteId)) return null;
    const note = room.stickyNotes.get(noteId);
    note.reactions = note.reactions || {};
    note.reactions[reaction] = (note.reactions[reaction] || 0) + 1;
    room.stickyNotes.set(noteId, note);
    return note;
  }

  addImage(roomId, image) {
    const room = this.rooms.get(roomId);
    if (room) room.images.set(image.id, image);
  }

  getRoomState(roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    return {
      id: room.id,
      users: Array.from(room.users.values()),
      canvasStrokes: room.canvasStrokes,
      stickyNotes: Array.from(room.stickyNotes.values()),
      images: Array.from(room.images.values()),
    };
  }

  updateCursor(socketId, x, y) {
    const room = this.getRoomBySocket(socketId);
    if (!room) return;
    const user = room.users.get(socketId);
    if (user) user.cursor = { x, y };
  }

  getRoomId(socketId) {
    return this.socketToRoom.get(socketId);
  }
}

module.exports = new RoomManager();
