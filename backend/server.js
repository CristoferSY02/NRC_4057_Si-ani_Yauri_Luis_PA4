const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

const origins = (
    process.env.CLIENT_ORIGINS ||
    'http://localhost:4200,http://localhost:3000,http://localhost:5173,http://localhost:3001'
)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || origins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Origen no permitido por CORS'));
    }
}));

app.use(express.json({ limit: '100kb' }));

// Ruta principal
app.get('/', (_req, res) => {
    res.json({
        mensaje: 'API PA4 Full Stack',
        estado: 'activa'
    });
});

// Verificar conexión con MongoDB
app.get('/api/health', (_req, res) => {
    res.json({
        estado: 'ok',
        baseDatos: mongoose.connection.readyState === 1
            ? 'conectada'
            : 'desconectada'
    });
});

// Rutas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/pedidos', require('./routes/pedidos'));

// Ruta no encontrada
app.use((_req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada.'
    });
});

// Manejo de errores
app.use((err, _req, res, _next) => {
    console.error('ERROR REAL:', err);

    if (err.code === 11000) {
        return res.status(409).json({
            mensaje: 'El registro ya existe.'
        });
    }

    return res.status(500).json({
        mensaje: 'Error interno del servidor.'
    });
});

// Iniciar servidor
const PORT = Number(process.env.PORT || 3000);

async function iniciarServidor() {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
        throw new Error(
            'Configura MONGODB_URI y JWT_SECRET en backend/.env'
        );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    app.listen(PORT, () => {
        console.log(`API lista en http://localhost:${PORT}`);
        console.log('MongoDB conectado correctamente');
    });
}

iniciarServidor().catch((error) => {
    console.error('No se pudo iniciar la API:', error);
    process.exit(1);
});