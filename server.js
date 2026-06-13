const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});
const PORT = process.env.PORT || 3000;
const ROOM_ID = 'loveline-room';

app.use(express.static(path.join(__dirname)));

io.on('connection', (socket) => {
  socket.join(ROOM_ID);

  socket.on('chat:message', (message) => {
    io.to(ROOM_ID).emit('chat:message', message);
  });

  socket.on('chat:clear', () => {
    io.to(ROOM_ID).emit('chat:clear');
  });
});

server.listen(PORT, () => {
  console.log(`LoveLine Chat running on http://localhost:${PORT}`);
});
