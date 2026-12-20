

const express = require('express');
const router = express.Router();

// Controladores
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

// Middleware de seguridad
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');

// Middleware de imágenes
const { uploadProductImage } = require('../middlewares/upload');

// Consultar todos los productos
router.get('/', getProducts);

// Consultar un producto
router.get('/:id', getProductById);

// Crear producto (solo administrador)
router.post(
    '/',
    auth,
    isAdmin,
    uploadProductImage,
    createProduct
);

// Modificar producto (solo administrador)
router.put(
    '/:id',
    auth,
    isAdmin,
    uploadProductImage,
    updateProduct
);

// Eliminar producto (solo administrador)
router.delete(
    '/:id',
    auth,
    isAdmin,
    deleteProduct
);

module.exports = router;