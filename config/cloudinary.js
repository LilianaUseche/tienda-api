
// Importamos Cloudinary
const cloudinary = require('cloudinary').v2;

// Cargamos las variables del archivo .env
require('dotenv').config();

// Configuramos la conexión
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Exportamos la conexión
module.exports = cloudinary;