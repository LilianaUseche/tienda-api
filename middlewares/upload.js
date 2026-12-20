

const multer = require('multer');
const cloudinary = require('../config/cloudinary');

// Guardamos temporalmente la imagen en memoria
const storage = multer.memoryStorage();

// Configuración de Multer
const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const formatosPermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (formatosPermitidos.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP'));
        }
    }
});

// Función para crear un middleware según la carpeta
const createUploadImage = (folder) => {

    return (req, res, next) => {

        upload.single('image')(req, res, async (error) => {

            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            // Si no se envió imagen, continuamos
            if (!req.file) {
                return next();
            }

            try {

                const resultado = await new Promise((resolve, reject) => {

                    const stream = cloudinary.uploader.upload_stream(
                        {
                            folder: `tienda-api/${folder}`,
                            resource_type: 'image',
                            transformation: [
                                {
                                    width: 500,
                                    height: 500,
                                    crop: 'limit'
                                }
                            ]
                        },
                        (error, resultado) => {

                            if (error) {
                                return reject(error);
                            }

                            resolve(resultado);
                        }
                    );

                    stream.end(req.file.buffer);
                });

                // Guardamos los datos de Cloudinary
                req.file.path = resultado.secure_url;
                req.file.filename = resultado.public_id;

                next();

            } catch (error) {

                console.error('Error al subir imagen:', error);

                return res.status(500).json({
                    success: false,
                    message: 'No se pudo subir la imagen a Cloudinary'
                });
            }
        });
    };
};

// Middleware para usuarios
const uploadUserImage = createUploadImage('usuarios');

// Middleware para productos
const uploadProductImage = createUploadImage('productos');

// Mantenemos uploadImage como exportación principal
// para no romper el registro de usuarios que ya funciona.
module.exports = uploadUserImage;

// Exportamos también el middleware de productos
module.exports.uploadProductImage = uploadProductImage;