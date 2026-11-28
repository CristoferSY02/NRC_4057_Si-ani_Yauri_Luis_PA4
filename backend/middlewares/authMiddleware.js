
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Comprobar que el usuario haya iniciado sesión
async function verificarToken(req, res, next) {
    try {
        const encabezado = req.headers.authorization;

        if (!encabezado || !encabezado.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para continuar.'
            });
        }

        const token = encabezado.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const usuario = await Usuario.findById(decoded.id);

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        req.usuario = {
            id: usuario._id,
            email: usuario.email,
            rol: usuario.rol
        };

        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Sesión inválida o expirada.'
        });
    }
}

// Comprobar si tiene permisos de administrador
function permitirRoles(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta acción.'
            });
        }

        next();
    };
}

module.exports = {
    verificarToken,
    permitirRoles
};
