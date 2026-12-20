
const cloudinary = require('./config/cloudinary');

async function probarCloudinary() {
    try {
        console.log('Conectando con Cloudinary...');

        const resultado = await cloudinary.api.ping();

        console.log('------------------------------');
        console.log('CLOUDINARY CONECTADO');
        console.log('------------------------------');
        console.log('Estado:', resultado.status);

    } catch (error) {
        console.log('------------------------------');
        console.log('ERROR DE CLOUDINARY');
        console.log('------------------------------');

        console.error('Error completo:', error);
        console.error('Mensaje:', error.message);
        console.error('Código HTTP:', error.http_code);
        console.error('Código:', error.code);
    }
}

probarCloudinary();


