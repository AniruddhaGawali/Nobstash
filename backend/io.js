const { Server } = require('socket.io');
const http = require('http');

const privateSocketController = require('./controllers/privateSocketController');
const liveSocketController = require('./controllers/liveSocketController');
const {
  notificationSocket,
} = require('./controllers/notificationSocketController');

const consultationSocketController = require('./controllers/consultationSocketController');
let io;

const initializeIo = (app, corsOptions) => {
  const server = http.createServer(app);
  io = new Server(server, {
    cors: corsOptions,
  });

  io.on('connection', (socket) => {
    // console.log("New client connected");
    privateSocketController(io, socket);
    liveSocketController(io, socket);
    notificationSocket(io, socket);
    consultationSocketController(io, socket);
  });

  io.on('disconnect', () => {
    // console.log('Client disconnected');
  });

  return server;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = { initializeIo, getIo };
