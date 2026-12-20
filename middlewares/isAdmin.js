
const isAdmin = (req, res, next) => {

    // Comprobar si existe un usuario autenticado
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Debes iniciar sesión.'
        });
    }

    // Comprobar si el usuario es administrador
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado. Solo administradores.'
        });
    }

    // Si es administrador, puede continuar
    next();
};

module.exports = isAdmin;
