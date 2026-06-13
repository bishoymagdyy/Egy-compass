const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');

let io;
// In-memory store: Maps userId (String) -> socket.id (String)
const userSockets = new Map();

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: '*', // Adjust to your frontend origin in production
      methods: ['GET', 'POST']
    }
  });

  // Authentication Middleware for Sockets
  io.use((socket, next) => {
    // Both 'token' or 'Authorization' headers are common patterns
    const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];

    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    try {
      // Remove 'Bearer ' if present
      const actualToken = token.startsWith('Bearer ') ? token.slice(7) : token;

      const decodedData = jwt.verify(actualToken, process.env.JWT_SECRET);
      socket.userId = decodedData.userId;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] User connected: ${socket.userId} (Socket: ${socket.id})`);

    // Bind userId to socketId
    userSockets.set(socket.userId.toString(), socket.id);

    // Handle Disconnect
    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.userId}`);
      userSockets.delete(socket.userId.toString());
    });
  });

  return io;
};

// Exported Utility Functions for Modules
const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

const getUserSocketId = (userId) => {
  return userSockets.get(userId.toString());
};

module.exports = {
  initSocket,
  getIO,
  getUserSocketId
};
