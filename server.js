const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Servir archivos estáticos (HTML, CSS, JS) de la carpeta 'public'
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json()); // Para poder leer JSON en el login

// --- 1. Módulo de Datos (Simulando Base de Datos) ---
// Usuarios permitidos (Requisito: Autenticación y Roles)
const users = [
    { username: "juan", role: "mozo" },
    { username: "maria", role: "cocinero" }
];

// Almacén de pedidos en memoria (RAM)
let pedidos = []; 

// --- 2. Rutas HTTP (API) ---

// Endpoint simple para Login
app.post('/login', (req, res) => {
    const { username, role } = req.body;
    const user = users.find(u => u.username === username && u.role === role);
    
    if (user) {
        res.json({ success: true, role: user.role });
    } else {
        res.json({ success: false, message: "Usuario o rol incorrecto" });
    }
});

// --- 3. Lógica de WebSockets (Tiempo Real) ---
io.on('connection', (socket) => {
    console.log('Nuevo cliente conectado');

    // Al conectarse, enviamos todos los pedidos actuales para que no vean la pantalla vacía
    socket.emit('cargar_pedidos', pedidos);

    // Evento: Mozo crea un pedido
    socket.on('nuevo_pedido', (data) => {
        const nuevoPedido = {
            id: Date.now(), // ID único basado en la hora
            mesa: data.mesa,
            platos: data.platos,
            estado: 'pendiente' // Estados: pendiente, preparando, listo
        };
        
        pedidos.push(nuevoPedido);

        // AVISAR A TODOS (Cocinero ve el pedido, Mozo ve confirmación)
        io.emit('pedido_creado', nuevoPedido);
    });

    // Evento: Cocinero cambia estado (Aceptar -> Preparando -> Listo)
    socket.on('actualizar_estado', (data) => {
        const { id, nuevoEstado } = data;
        
        // Actualizamos el array en memoria
        const pedidoIndex = pedidos.findIndex(p => p.id === id);
        if (pedidoIndex !== -1) {
            pedidos[pedidoIndex].estado = nuevoEstado;
            
            // AVISAR A TODOS del cambio
            io.emit('cambio_estado', { id, estado: nuevoEstado });
        }
    });
});

// Iniciar servidor
server.listen(3000, () => {
    console.log('Servidor Restaurante corriendo en http://localhost:3000');
});