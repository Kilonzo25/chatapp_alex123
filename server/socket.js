const users = new Map(); // socket.id → user
const messages = new Map(); // room → [messages]

function getPrivateRoom(user1, user2) {
  return `private_${[user1, user2].sort().join('_')}`;
}

function setupSocket(io) {
  io.on('connection', (socket) => {
    const username = socket.handshake.query.username || 'Guest' + Math.floor(Math.random() * 9999);
    const user = { id: socket.id, username, online: true };
    users.set(socket.id, user);

    // Send updated user list
    io.emit('users:update', Array.from(users.values()));

    // Join global room by default
    socket.join('global');
    socket.emit('messages:history', messages.get('global') || []);

    socket.on('join:room', (room) => {
      socket.leaveAll();
      socket.join(room);
      socket.emit('messages:history', messages.get(room) || []);
    });

    socket.on('message:send', (data) => {
      const message = {
        id: Date.now() + Math.random(),
        text: data.text || '',
        sender: username,
        room: data.room || 'global',
        privateTo: data.privateTo,
        timestamp: Date.now(),
        readBy: [username],
        file: data.file,
        reactions: {}
      };

      const targetRoom = data.privateTo 
        ? getPrivateRoom(username, data.privateTo)
        : (data.room || 'global');

      if (!messages.has(targetRoom)) messages.set(targetRoom, []);
      messages.get(targetRoom).push(message);

      // Send to correct room or private chat
      if (data.privateTo) {
        const recipient = Array.from(users.values()).find(u => u.username === data.privateTo);
        if (recipient) {
          io.to(recipient.id).emit('message:new', message);
          socket.emit('message:new', message);
        }
      } else {
        io.to(targetRoom).emit('message:new', message);
      }
    });

    socket.on('typing', ({ room, isTyping }) => {
      socket.to(room || 'global').emit('user:typing', { username, isTyping });
    });

    socket.on('message:read', ({ messageId, room }) => {
      const roomMsgs = messages.get(room || 'global');
      if (roomMsgs) {
        const msg = roomMsgs.find(m => m.id === messageId);
        if (msg && !msg.readBy.includes(username)) {
          msg.readBy.push(username);
          io.to(room || 'global').emit('message:read', { messageId, username });
        }
      }
    });

    socket.on('reaction:add', ({ messageId, emoji, room }) => {
      const roomMsgs = messages.get(room || 'global');
      const msg = roomMsgs?.find(m => m.id === messageId);
      if (msg) {
        if (!msg.reactions[emoji]) msg.reactions[emoji] = [];
        if (!msg.reactions[emoji].includes(username)) {
          msg.reactions[emoji].push(username);
          io.to(room || 'global').emit('reaction:update', { messageId, reactions: msg.reactions });
        }
      }
    });

    socket.on('disconnect', () => {
      users.delete(socket.id);
      io.emit('users:update', Array.from(users.values()));
      io.emit('user:left', { username });
    });
  });
}

module.exports = { setupSocket };