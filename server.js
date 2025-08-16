const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Serve static files
app.use(express.static(path.join(__dirname)));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Handle joining a room
    socket.on('join-room', (data) => {
        socket.join(data.room);
        socket.room = data.room;
        socket.username = data.username;
        
        // Notify others in the room
        socket.to(data.room).emit('user-joined', {
            username: data.username
        });
        
        console.log(`${data.username} joined room: ${data.room}`);
    });

    // Handle leaving a room
    socket.on('leave-room', (room) => {
        socket.leave(room);
        
        // Notify others in the room
        socket.to(room).emit('user-left', {
            username: socket.username
        });
        
        console.log(`${socket.username} left room: ${room}`);
    });

    // Handle sending messages
    socket.on('send-message', (data) => {
        // Broadcast to all users in the room except sender
        socket.to(data.room).emit('message', {
            message: data.message,
            username: data.username,
            timestamp: new Date()
        });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        if (socket.room && socket.username) {
            socket.to(socket.room).emit('user-left', {
                username: socket.username
            });
        }
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});