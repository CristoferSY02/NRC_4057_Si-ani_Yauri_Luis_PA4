
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { verificarToken } = require('../middlewares/authMiddleware');

const router = express.Router();

// REGISTRAR USUARIO
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios.'
            });
        }

        if (typeof email !== 'string' ||
            typeof password !== 'string' ||
            password.length < 8) {
            return res.status(400).json({
                mensaje: 'Verifica el correo y la contraseña. Debe tener al menos 8 caracteres.'
            });
        }

        const correo = email.trim().toLowerCase();

        const usuarioExistente = await Usuario.findOne({
            email: correo
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: 'Este correo ya está registrado.'
            });
        }

        const passwordEncriptada = await bcrypt.hash(password, 12);

        const nuevoUsuario = new Usuario({
            email: correo,
            password: passwordEncriptada,
            rol: 'usuario'
        });

        await nuevoUsuario.save();

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente.'
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'Este correo ya está registrado.'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar el usuario.'
        });
    }
});

// INICIAR SESIÓN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                mensaje: 'Ingresa tu correo y contraseña.'
            });
        }

        const correo = email.trim().toLowerCase();

        const usuario = await Usuario.findOne({
            email: correo
        }).select('+password');

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        const passwordCorrecta = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordCorrecta) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        const token = jwt.sign(
            {
                id: usuario._id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '2h'
            }
        );

        return res.json({
            mensaje: 'Inicio de sesión exitoso.',
            token,
            usuario: {
                id: usuario._id,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión.'
        });
    }
});
// CERRAR SESIÓN
router.post('/logout', verificarToken, (req, res) => {
    return res.json({
        mensaje: 'Sesión cerrada correctamente.'
    });
});
// CONSULTAR PERFIL DEL USUARIO AUTENTICADO
router.get('/perfil', verificarToken, (req, res) => {
    return res.json({
        mensaje: 'Usuario autenticado correctamente.',
        usuario: req.usuario
    });
});

module.exports = router;
