const express = require('express');
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');
const { verificarToken, permitirRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

const ESTADOS_VALIDOS = ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'];

// CREAR PEDIDO (usuario autenticado)
router.post('/', verificarToken, async (req, res) => {
    try {
        const { items, direccionEnvio } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: 'Debes enviar al menos un producto en el pedido.'
            });
        }

        const itemsProcesados = [];
        let total = 0;

        for (const item of items) {
            const productoId = item.productoId || item.producto;
            const cantidad = Number(item.cantidad);

            if (!productoId || !mongoose.Types.ObjectId.isValid(productoId)) {
                return res.status(400).json({
                    mensaje: 'ID de producto inválido en el pedido.'
                });
            }

            if (!Number.isInteger(cantidad) || cantidad < 1) {
                return res.status(400).json({
                    mensaje: 'La cantidad de cada producto debe ser un entero mayor a 0.'
                });
            }

            const productoDB = await Producto.findById(productoId);
            if (!productoDB) {
                return res.status(404).json({
                    mensaje: `Producto no encontrado (${productoId}).`
                });
            }

            if (productoDB.stock < cantidad) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente para "${productoDB.nombre}". Disponible: ${productoDB.stock}.`
                });
            }

            const precioUnitario = productoDB.precio;
            const subtotal = Number((precioUnitario * cantidad).toFixed(2));
            total = Number((total + subtotal).toFixed(2));

            productoDB.stock -= cantidad;
            await productoDB.save();

            itemsProcesados.push({
                producto: productoDB._id,
                nombre: productoDB.nombre,
                precioUnitario,
                cantidad,
                subtotal
            });
        }

        const nuevoPedido = new Pedido({
            usuario: req.usuario.id,
            items: itemsProcesados,
            total,
            direccionEnvio: typeof direccionEnvio === 'string' ? direccionEnvio.trim() : ''
        });

        await nuevoPedido.save();

        return res.status(201).json({
            mensaje: 'Pedido creado correctamente.',
            pedido: nuevoPedido
        });
    } catch (error) {
        console.error('Error al crear pedido:', error);
        return res.status(500).json({
            mensaje: 'Error interno al crear el pedido.'
        });
    }
});

// HISTORIAL DEL USUARIO AUTENTICADO
router.get('/mis-pedidos', verificarToken, async (req, res) => {
    try {
        const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ createdAt: -1 });
        return res.json(pedidos);
    } catch (error) {
        console.error('Error al obtener mis pedidos:', error);
        return res.status(500).json({
            mensaje: 'Error interno al consultar tus pedidos.'
        });
    }
});

// LISTAR TODOS LOS PEDIDOS (solo admin)
router.get('/', verificarToken, permitirRoles('admin'), async (_req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate('usuario', 'email rol')
            .sort({ createdAt: -1 });

        return res.json(pedidos);
    } catch (error) {
        console.error('Error al listar pedidos:', error);
        return res.status(500).json({
            mensaje: 'Error interno al listar los pedidos.'
        });
    }
});

// DETALLE DE UN PEDIDO (dueño o admin)
router.get('/:id', verificarToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ mensaje: 'ID de pedido no válido.' });
        }

        const pedido = await Pedido.findById(req.params.id).populate('usuario', 'email rol');
        if (!pedido) {
            return res.status(404).json({ mensaje: 'Pedido no encontrado.' });
        }

        const esDueno = pedido.usuario._id.toString() === req.usuario.id.toString();
        const esAdmin = req.usuario.rol === 'admin';

        if (!esDueno && !esAdmin) {
            return res.status(403).json({ mensaje: 'No tienes permiso para ver este pedido.' });
        }

        return res.json(pedido);
    } catch (error) {
        console.error('Error al obtener detalle de pedido:', error);
        return res.status(500).json({ mensaje: 'Error interno al obtener el pedido.' });
    }
});

// ACTUALIZAR ESTADO DE PEDIDO (solo admin)
router.patch('/:id/estado', verificarToken, permitirRoles('admin'), async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ mensaje: 'ID de pedido no válido.' });
        }

        const { estado } = req.body;
        if (!ESTADOS_VALIDOS.includes(estado)) {
            return res.status(400).json({
                mensaje: `Estado inválido. Usa uno de: ${ESTADOS_VALIDOS.join(', ')}.`
            });
        }

        const pedidoActualizado = await Pedido.findByIdAndUpdate(
            req.params.id,
            { estado },
            { new: true, runValidators: true }
        ).populate('usuario', 'email rol');

        if (!pedidoActualizado) {
            return res.status(404).json({ mensaje: 'Pedido no encontrado.' });
        }

        return res.json({
            mensaje: 'Estado del pedido actualizado.',
            pedido: pedidoActualizado
        });
    } catch (error) {
        console.error('Error al actualizar estado del pedido:', error);
        return res.status(500).json({
            mensaje: 'Error interno al actualizar el estado del pedido.'
        });
    }
});

module.exports = router;