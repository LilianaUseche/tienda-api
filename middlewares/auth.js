
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        // Obtener el token enviado por el usuario
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No autorizado. Debes iniciar sesión.'
            });
        }

        // Extraer el token
        const token = authHeader.split(' ')[1];

        // Comprobar que el token es válido
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Buscar al usuario en MongoDB
        const user = await User.findById(decoded.id)
            .select('-password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'El usuario ya no existe.'
            });
        }

        // Guardar el usuario para utilizarlo en los controladores
        req.user = user;

        // Continuar con la siguiente función
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token inválido o caducado.'
        });
    }
};

module.exports = auth;
