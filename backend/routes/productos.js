
const express = require('express');
const mongoose = require('mongoose');
const Producto = require('../models/Producto');

const {
    verificarToken,
    permitirRoles
} = require('../middlewares/authMiddleware');

const router = express.Router();

// Todas las rutas requieren iniciar sesión
router.use(verificarToken);

// CONSULTAR TODOS LOS PRODUCTOS
router.get('/', async (req, res) => {
    try {
        const productos = await Producto.find().sort({ createdAt: -1 });
        res.json(productos);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar los productos.'
        });
    }
});

// CONSULTAR UN PRODUCTO POR ID
router.get('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                mensaje: 'ID de producto no válido.'
            });
        }

        const producto = await Producto.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        res.json(producto);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar el producto.'
        });
    }
});

// REGISTRAR PRODUCTO: SOLO ADMIN
router.post('/', permitirRoles('admin'), async (req, res) => {
    try {
        const nuevoProducto = new Producto(req.body);
        const productoGuardado = await nuevoProducto.save();

        res.status(201).json(productoGuardado);

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                mensaje: 'Los datos del producto no son válidos.',
                detalle: error.message
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar el producto.'
        });
    }
});

// ACTUALIZAR PRODUCTO: SOLO ADMIN
router.put('/:id', permitirRoles('admin'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                mensaje: 'ID de producto no válido.'
            });
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!productoActualizado) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        res.json(productoActualizado);

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                mensaje: 'Los datos del producto no son válidos.',
                detalle: error.message
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el producto.'
        });
    }
});

// ELIMINAR PRODUCTO: SOLO ADMIN
router.delete('/:id', permitirRoles('admin'), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                mensaje: 'ID de producto no válido.'
            });
        }

        const productoEliminado = await Producto.findByIdAndDelete(
            req.params.id
        );

        if (!productoEliminado) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        res.json({
            mensaje: 'Producto eliminado correctamente.'
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar el producto.'
        });
    }
});

module.exports = router;
