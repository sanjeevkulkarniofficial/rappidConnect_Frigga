const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');

let ioInstance = null;

const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.on('connection', async (socket) => {
    socket.join('public:discovery');

    socket.on('vendor:watch', (vendorId) => {
      if (vendorId) {
        socket.join(`vendorWatch:${vendorId}`);
      }
    });

    socket.on('vendor:unwatch', (vendorId) => {
      if (vendorId) {
        socket.leave(`vendorWatch:${vendorId}`);
      }
    });

    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('_id role isActive');

        if (user && user.isActive) {
          socket.join(`user:${user._id.toString()}`);

          if (user.role === 'admin') {
            socket.join('role:admin');
          } else if (user.role === 'vendor') {
            const vendor = await Vendor.findOne({ userId: user._id }).select('_id');
            if (vendor) {
              socket.join(`vendor:${vendor._id.toString()}`);
            }
          }
        }
      } catch {
        // Keep unauthenticated public discovery connection
      }
    }
  });

  return ioInstance;
};

const getIO = () => ioInstance;

const emitToRooms = (rooms, event, payload) => {
  if (!ioInstance) return;
  const roomList = Array.isArray(rooms) ? rooms : [rooms];
  roomList.filter(Boolean).forEach((room) => {
    ioInstance.to(room).emit(event, payload);
  });
};

module.exports = { initSocket, getIO, emitToRooms };
