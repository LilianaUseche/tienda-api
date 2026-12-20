
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');

const products = [
    {
        reference: 'BOL-001',
        name: 'Bolso Florencia',
        description: 'Bolso elegante de piel natural, ideal para uso diario.',
        price: 90,
        category: 'Bolsos',
        material: 'Piel natural',
        color: 'Marrón',
        stock: 12
    },
    {
        reference: 'BOL-002',
        name: 'Bolso Verona',
        description: 'Bolso de diseño moderno con acabado elegante.',
        price: 75,
        category: 'Bolsos',
        material: 'Piel sintética',
        color: 'Negro',
        stock: 8
    },
    {
        reference: 'ZAP-001',
        name: 'Zapatos Elegance',
        description: 'Zapatos cómodos y elegantes para ocasiones especiales.',
        price: 65,
        category: 'Calzado',
        material: 'Piel',
        color: 'Negro',
        stock: 15
    },
    {
        reference: 'CAR-001',
        name: 'Cartera Classic',
        description: 'Cartera compacta con varios compartimentos.',
        price: 35,
        category: 'Carteras',
        material: 'Piel natural',
        color: 'Rojo',
        stock: 20
    },
    {
        reference: 'CIN-001',
        name: 'Cinturón Milano',
        description: 'Cinturón de estilo clásico con hebilla metálica.',
        price: 28,
        category: 'Accesorios',
        material: 'Piel',
        color: 'Marrón',
        stock: 18
    }
];

const seedProducts = async () => {
    try {
        await connectDB();

        console.log('Comenzando la carga de productos...');

        let creados = 0;
        let existentes = 0;

        for (const productData of products) {
            const productoExistente = await Product.findOne({
                reference: productData.reference
            });

            if (productoExistente) {
                console.log(`Ya existe: ${productData.reference}`);
                existentes++;
                continue;
            }

            await Product.create(productData);

            console.log(`Producto creado: ${productData.name}`);
            creados++;
        }

        console.log('--------------------------------');
        console.log('Carga de productos finalizada.');
        console.log(`Productos creados: ${creados}`);
        console.log(`Productos ya existentes: ${existentes}`);
        console.log('--------------------------------');

    } catch (error) {
        console.error('Error al cargar los productos:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
        console.log('Conexión a MongoDB cerrada.');
    }
};

seedProducts();
