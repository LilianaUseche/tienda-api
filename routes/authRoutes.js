
const express = require('express');

const router = express.Router();

// Controladores
const {
    register,
    login
} = require('../controllers/authController');

// Middleware de subida de imágenes
const uploadImage = require('../middlewares/upload');

// ===================================
// REGISTRAR USUARIO CON FOTOGRAFÍA
// ===================================
router.post('/register', uploadImage, register);

// ===================================
// INICIAR SESIÓN
// ===================================
router.post('/login', login);

module.exports = router;