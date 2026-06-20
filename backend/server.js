const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }
});

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use((req, res, next) => {
  req.io = io;
  next();
});

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/telehealth')
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/prescriptions', require('./routes/prescriptions'));
app.use('/api/medical-records', require('./routes/medicalRecords'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/schedules', require('./routes/schedules'));
app.use('/api/video-sessions', require('./routes/videoSessions'));
app.use('/api/dashboard', require('./routes/dashboard'));

io.on('connection', (socket) => {
  console.log('New client connected');
  
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('join-user', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their notification room`);
  });
  
  socket.on('signal', (data) => {
    socket.to(data.roomId).emit('signal', data);
  });
  
  socket.on('chat-message', (data) => {
    socket.to(data.roomId).emit('chat-message', data);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const PORT = process.env.PORT || 5000;

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use!`);
    console.log('Trying a different port...');
    server.listen(0, () => {
      const newPort = server.address().port;
      console.log(`Server running on random available port: ${newPort}`);
    });
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
