const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" } // اجازه اتصال از هر جای دنیا
});

// سرو کردن فایل‌های استاتیک (HTML و غیره)
app.use(express.static(path.join(__dirname, '/')));

io.on('connection', (socket) => {
    console.log('✅ User connected:', socket.id);

    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        console.log(`👤 User ${socket.id} joined room: ${roomId}`);
        socket.to(roomId).emit('peer-joined', socket.id);
    });

    socket.on('video-frame', (data) => {
        // ارسال فریم به بقیه افراد اتاق
        socket.to(data.roomId).emit('video-frame', data);
    });

    socket.on('disconnect', () => {
        console.log('❌ User disconnected:', socket.id);
    });
});

// رندر کردن پورت از محیط Render یا پورت ۳۰۰۰ محلی
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});
