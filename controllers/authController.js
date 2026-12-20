

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cloudinary = require('../config/cloudinary');

// ===================================
// ELIMINAR IMAGEN SI FALLA EL REGISTRO
// ===================================

const deleteUploadedImage = async (req) => {
    if (req.file && req.file.filename) {
        try {
            await cloudinary.uploader.destroy(req.file.filename);
            console.log('Imagen eliminada de Cloudinary');
        } catch (error) {
            console.error('Error al eliminar imagen:', error.message);
        }
    }
};

// ===================================
// 1. REGISTRAR UN USUARIO
// ===================================

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Comprobar campos obligatorios
        if (!name || !email || !password) {
            await deleteUploadedImage(req);

            return res.status(400).json({
                success: false,
                message: 'Nombre, correo y contraseña son obligatorios'
            });
        }

        // Comprobar longitud de contraseña
        if (password.length < 8) {
            await deleteUploadedImage(req);

            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        // Comprobar si el correo ya existe
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            await deleteUploadedImage(req);

            return res.status(409).json({
                success: false,
                message: 'Este correo electrónico ya está registrado'
            });
        }

        // Cifrar contraseña
        const hashedPassword = await bcrypt.hash(password, 12);

        // Preparar imagen
        const image = req.file
            ? {
                url: req.file.path,
                public_id: req.file.filename
            }
            : {
                url: null,
                public_id: null
            };

        // Crear usuario
        // El rol siempre será user.
        // Nunca utilizamos el rol enviado desde Insomnia.
        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: 'user',
            image
        });

        res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                image: user.image
            }
        });

    } catch (error) {

        // Si falla el registro, eliminar la imagen subida
        await deleteUploadedImage(req);

        // Correo duplicado
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Este correo electrónico ya está registrado'
            });
        }

        console.error('Error al registrar usuario:', error);

        res.status(500).json({
            success: false,
            message: 'Error al registrar el usuario'
        });
    }
};


// ===================================
// 2. INICIAR SESIÓN
// ===================================

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Debes introducir correo y contraseña'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Correo o contraseña incorrectos'
            });
        }

        const passwordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Correo o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Inicio de sesión correcto',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                image: user.image
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
};
// ===================================
// EXPORTAR FUNCIONES
// ===================================

module.exports = {
    register,
    login
};
