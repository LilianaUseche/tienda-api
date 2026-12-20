
const Product = require('../models/Product');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// ===================================
// FUNCION AUXILIAR: ELIMINAR IMAGEN
// ===================================

const deleteCloudinaryImage = async (public_id) => {
    if (!public_id) return;

    try {
        await cloudinary.uploader.destroy(public_id);
    } catch (error) {
        console.error('Error al eliminar imagen de Cloudinary:', error);
    }
};

// ===================================
// 1. MOSTRAR TODOS LOS PRODUCTOS
// ===================================

const getProducts = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            success: true,
            total: products.length,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener los productos',
            error: error.message
        });
    }
};

// ===================================
// 2. MOSTRAR UN PRODUCTO
// ===================================

const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        const status = error.name === 'CastError' ? 400 : 500;

        res.status(status).json({
            success: false,
            message: 'Error al buscar el producto',
            error: error.message
        });
    }
};

// ===================================
// 3. CREAR UN PRODUCTO
// ===================================

const createProduct = async (req, res) => {
    try {
        const {
        reference,
        name,
        description,
        price,
        category,
        material,
        color,
        stock
    } = req.body;

        if (
            !reference ||
            !name ||
            !description ||
            !category ||
            !material ||
            !color ||
            price === undefined ||
            stock === undefined
        ) {
            if (req.file) {
                await deleteCloudinaryImage(req.file.filename);
            }

            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        const product = await Product.create({
            reference,
            name,
            description,
            price,
            category,
            material,
            color,
            stock,
            image: req.file ? {
                url: req.file.path,
                public_id: req.file.filename
            } : undefined
        });

        res.status(201).json({
            success: true,
            message: 'Producto creado correctamente',
            product
        });

    } catch (error) {
        if (req.file) {
            await deleteCloudinaryImage(req.file.filename);
        }

        res.status(400).json({
            success: false,
            message: 'No se pudo crear el producto',
            error: error.message
        });
    }
};

// ===================================
// 4. MODIFICAR UN PRODUCTO
// ===================================

const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            if (req.file) {
                await deleteCloudinaryImage(req.file.filename);
            }

            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        // Solo permitimos modificar estos campos
        const allowedFields = [
            'reference',
            'name',
            'description',
            'price',
            'category',
            'material',
            'color',
            'stock'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        });

        // Si se envió una imagen nueva
        if (req.file) {
            const oldPublicId = product.image?.public_id;

            product.image = {
                url: req.file.path,
                public_id: req.file.filename
            };

            await product.save();

            // Eliminamos la imagen anterior después de guardar
            if (oldPublicId) {
                await deleteCloudinaryImage(oldPublicId);
            }

        } else {
            await product.save();
        }

        res.status(200).json({
            success: true,
            message: 'Producto actualizado correctamente',
            product
        });

    } catch (error) {
        // Si falla la actualización, limpiamos la imagen nueva
        if (req.file) {
            await deleteCloudinaryImage(req.file.filename);
        }

        res.status(400).json({
            success: false,
            message: 'Error al actualizar el producto',
            error: error.message
        });
    }
};

// ===================================
// 5. ELIMINAR UN PRODUCTO
// ===================================

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        // Quitar el producto de los favoritos
        // de todos los usuarios
        await User.updateMany(
            { favorites: product._id },
            { $pull: { favorites: product._id } }
        );

        // Eliminar la imagen de Cloudinary
        if (product.image?.public_id) {
            await deleteCloudinaryImage(product.image.public_id);
        }

        // Eliminar el producto de MongoDB
        await product.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Producto eliminado correctamente'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al eliminar el producto',
            error: error.message
        });
    }
};

// ===================================
// EXPORTAR CONTROLADORES
// ===================================

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};