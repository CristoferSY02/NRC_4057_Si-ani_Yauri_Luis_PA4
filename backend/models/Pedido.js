const mongoose = require('mongoose');

const itemPedidoSchema = new mongoose.Schema(
    {
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Producto',
            required: true
        },
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        precioUnitario: {
            type: Number,
            required: true,
            min: 0.01
        },
        cantidad: {
            type: Number,
            required: true,
            min: [1, 'La cantidad debe ser al menos 1'],
            validate: {
                validator: Number.isInteger,
                message: 'La cantidad debe ser un número entero'
            }
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0.01
        }
    },
    { _id: false }
);

const pedidoSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Usuario',
            required: true
        },
        items: {
            type: [itemPedidoSchema],
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length > 0,
                message: 'El pedido debe contener al menos un producto'
            }
        },
        total: {
            type: Number,
            required: true,
            min: 0.01
        },
        estado: {
            type: String,
            enum: ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'],
            default: 'pendiente'
        },
        direccionEnvio: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Pedido', pedidoSchema);