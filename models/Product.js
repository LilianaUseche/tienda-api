

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({

    reference: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    material: {
        type: String,
        required: true,
        trim: true
    },

    color: {
        type: String,
        required: true,
        trim: true
    },

    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    image: {
        url: {
            type: String,
            default: null
        },
        public_id: {
            type: String,
            default: null
        }
    }

}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;