const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'A product must have a name'],
        trim: true,
        unique: true,
        maxlength: [100, 'A product name must have less than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'A product must have a description']
    },
    price: {
        type: Number,
        required: [true, 'A product must have a price']
    },
    category: {
        type: String,
        required: [true, 'A product must have a category'],
        enum: {
            values: ['Electronics', 'Clothing', 'Home', 'Books', 'Beauty'],
            message: 'Category is either: Electronics, Clothing, Home, Books, or Beauty'
        }
    },
    image: {
    type: String,
    default: 'https://via.placeholder.com/300' // A default image if none is uploaded
    },
    stock: {
        type: Number,
        default: 0
    },
    ratingsAverage: {
        type: Number,
        default: 4.5,
        min: [1, 'Rating must be above 1.0'],
        max: [5, 'Rating must be below 5.0']
    },
    ratingsQuantity: {
    type: Number,
    default: 0 // This ensures it starts at 0 rather than being empty
    },
    seller: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: [true, 'A product must belong to a seller']
    }
}, { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// We index the price and category because users will filter/sort by these frequently.
productSchema.index({ price: 1, category: 1 });
productSchema.index({ name: 'text' }); 

const Product = mongoose.model('Product', productSchema);

module.exports = Product;