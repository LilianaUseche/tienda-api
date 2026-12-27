
const express = require('express');
const router = express.Router();

// Controladores
const {
    getUsers,
    getUserById,
    getProfile,
    updateProfile,
    updateUserRole,
    deleteUser,
    addFavorite,
    getFavorites,
    removeFavorite
} = require('../controllers/userController');

// Middleware
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');


// ***********************************
// CONSULTAR MI PERFIL
// GET /api/users/me
// ***********************************
router.get('/me', auth, getProfile);

// ***********************************
// MODIFICAR MI PERFIL
// PUT /api/users/me
// ***********************************
router.put('/me', auth, updateProfile);

// ***********************************
// CONSULTAR TODOS LOS USUARIOS
// SOLO ADMIN
// GET /api/users
// ***********************************
router.get('/', auth, isAdmin, getUsers);

// ***********************************
// CAMBIAR EL ROL DE UN USUARIO
// SOLO ADMINISTRADORES
// PATCH /api/users/:id/role
// ***********************************

router.patch(
    '/:id/role',
    auth,
    isAdmin,
    updateUserRole
);
// ***********************************
// ELIMINAR CUENTA DEL USUARIO LOGUEADO
// ***********************************
router.delete('/me', auth, (req, res) => {
    req.params.id = req.user.id;
    deleteUser(req, res);
});
// ***********************************
// ELIMINAR UN USUARIO
// ***********************************
router.delete('/:id', auth, deleteUser);
// ***********************************
// FAVORITOS
// ***********************************
router.get('/me/favorites', auth, getFavorites);
router.post('/me/favorites/:productId', auth, addFavorite);
router.delete('/me/favorites/:productId', auth, removeFavorite);
// ***********************************
// CONSULTAR UN USUARIO POR ID
// SOLO ADMIN
// GET /api/users/:id
// ***********************************
router.get('/:id', auth, isAdmin, getUserById);



module.exports = router;
