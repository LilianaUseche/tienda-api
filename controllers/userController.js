
const Product = require('../models/Product');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// ===================================
// FUNCION AUXILIAR: ELIMINAR IMAGEN
// ===================================
const deleteCloudinaryImage = async (public_id) => {
    if (!public_id) return;

    try {
        const resultado = await cloudinary.uploader.destroy(public_id);

        if (resultado.result !== 'ok' && resultado.result !== 'not found') {
            throw new Error('Cloudinary no pudo eliminar la imagen.');
        }

    } catch (error) {
        console.error(
            'Error al eliminar imagen de Cloudinary:',
            error.message
        );

        throw error;
    }
};

// ===================================
// 1. OBTENER TODOS LOS USUARIOS
// ===================================

const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .populate('favorites');

        res.status(200).json({
            success: true,
            total: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener los usuarios',
            error: error.message
        });
    }
};

// ===================================
// 2. OBTENER UN USUARIO POR ID
// ===================================

const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('favorites');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al buscar el usuario',
            error: error.message
        });
    }
};

// ===================================
// 3. CONSULTAR MI PERFIL
// ===================================

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password')
            .populate('favorites');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al consultar el perfil',
            error: error.message
        });
    }
};

// ===================================
// 4. MODIFICAR MI PERFIL
// ===================================

const updateProfile = async (req, res) => {
    try {
        const allowedFields = ['name', 'email'];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No hay datos válidos para actualizar'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        )
        .select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Perfil actualizado correctamente',
            user
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al actualizar el perfil',
            error: error.message
        });
    }
};

// ===================================
// 5. CAMBIAR EL ROL DE UN USUARIO
// SOLO ADMINISTRADORES
// ===================================

const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const { id } = req.params;

        if (!role) {
            return res.status(400).json({
                success: false,
                message: 'Debes indicar el nuevo rol'
            });
        }

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'El rol debe ser user o admin'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        user.role = role;

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Rol actualizado correctamente',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al cambiar el rol',
            error: error.message
        });
    }
};

// ===================================
// 6. ELIMINAR UN USUARIO
// ===================================

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Comprobar si quien realiza la operación es administrador
        const esAdmin = req.user.role === 'admin';

        // Comprobar si está eliminando su propia cuenta
        const esPropietario = req.user.id === id;

        // Solo puede eliminar si es administrador o dueño de la cuenta
        if (!esAdmin && !esPropietario) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para eliminar esta cuenta'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Primero eliminamos la fotografía de Cloudinary
        if (user.image && user.image.public_id) {
            await deleteCloudinaryImage(user.image.public_id);
        }

        // Después eliminamos el usuario de MongoDB
        await user.deleteOne();

        return res.status(200).json({
            success: true,
            message: 'Cuenta eliminada correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar usuario:', error);

        return res.status(500).json({
            success: false,
            message: 'No se pudo eliminar la cuenta. Inténtalo nuevamente.'
        });
    }
};

 // ===================================
 // 7. AÑADIR PRODUCTO A FAVORITOS
 // ===================================

const addFavorite = async (req, res) => {
    try {
        const { productId } = req.params;

        // Comprobar que existe el producto
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        // $addToSet evita productos duplicados
        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                $addToSet: { favorites: productId }
            },
            { new: true }
        )
        .select('-password')
        .populate('favorites');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Producto añadido a favoritos',
            favorites: user.favorites
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al añadir favorito',
            error: error.message
        });
    }
};


// ===================================
// 8. CONSULTAR MIS FAVORITOS
// ===================================

const getFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password')
            .populate('favorites');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            total: user.favorites.length,
            favorites: user.favorites
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al consultar favoritos',
            error: error.message
        });
    }
};


// ===================================
// 9. ELIMINAR PRODUCTO DE FAVORITOS
// ===================================

const removeFavorite = async (req, res) => {
    try {
        const { productId } = req.params;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                $pull: { favorites: productId }
            },
            { new: true }
        )
        .select('-password')
        .populate('favorites');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Producto eliminado de favoritos',
            favorites: user.favorites
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al eliminar favorito',
            error: error.message
        });
    }
};

// ===================================
// EXPORTAR CONTROLADORES
// ===================================

module.exports = {
    getUsers,
    getUserById,
    getProfile,
    updateProfile,
    updateUserRole,
    deleteUser,
    addFavorite,
    getFavorites,
    removeFavorite
};