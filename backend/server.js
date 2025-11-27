const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Servir los archivos del frontend (HTML y CSS)
app.use(express.static(path.join(__dirname, '../frontend')));

// Lógica de conexión
io.on('connection', (socket) => {
    console.log('Un usuario se ha conectado');

    // Escuchar cuando el cliente envía un mensaje ('chat message')
    socket.on('chat message', (msg) => {
        // Reenviar el mensaje a TODOS los conectados (incluido el que lo envió)
        io.emit('chat message', msg);
    });

    socket.on('disconnect', () => {
        console.log('Usuario desconectado');
    });
});

// Iniciar servidor en puerto 3000
server.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});