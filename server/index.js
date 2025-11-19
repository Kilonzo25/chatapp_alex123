// server/index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",  // Vite dev server
    methods: ["GET", "POST"]
  }
});

// Store all connected users
const users = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // 1. User joins with username
  socket.on('user_join', (username) => {
    users[socket.id] = { id: socket.id, username };

    // Tell everyone a new user joined
    socket.broadcast.emit('user_joined', { username });

    // Send full user list to everyone
    io.emit('user_list', Object.values(users));
    
    console.log(`${username} joined the chat`);
  });

  // 2. Receive and broadcast messages
  socket.on('send_message', ({ message }) => {
    const user = users[socket.id];
    if (user) {
      const msgData = {
        id: Date.now() + Math.random(),
        username: user.username,
        message,
        timestamp: new Date().toISOString()
      };
      io.emit('receive_message', msgData);  // Send to ALL clients
    }
  });

  // 3. Typing indicator
  socket.on('typing', (isTyping) => {
    const user = users[socket.id];
    if (user) {
      socket.broadcast.emit('typing_users', isTyping ? [user.username] : []);
    }
  });

  // 4. User disconnects
  socket.on('disconnect', () => {
    const user = users[socket.id];
    if (user) {
      delete users[socket.id];
      socket.broadcast.emit('user_left', { username: user.username });
      io.emit('user_list', Object.values(users));
      console.log(`${user.username} left the chat`);
    }
  });
});

// Simple route to know server is running
app.get('/', (req, res) => {
  res.send('<h1>Chat Server Running - Port 5000</h1>');
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});