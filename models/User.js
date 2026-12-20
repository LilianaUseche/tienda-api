
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    // Nombre del usuario
    name: {
        type: String,
        required: true,
        trim: true
    },

    // Correo electrónico
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // Contraseña
    password: {
        type: String,
        required: true,
        select: false
    },

    // Rol del usuario
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },

    // Imagen del usuario alojada en Cloudinary
    image: {
        url: {
            type: String,
            default: null
        },
        public_id: {
            type: String,
            default: null
        }
    },

    // Productos favoritos del usuario
    favorites: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'
        }
    ]

}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

module.exports = User;
