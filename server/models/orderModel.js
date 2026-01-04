const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    items: [
        {
            product: {
                type: mongoose.Schema.ObjectId,
                ref: 'Product',
                required: true
            },
            seller: {
                type: mongoose.Schema.ObjectId,
                ref: 'User',
                required: true
            },
            quantity: {
                type: Number,
                required: true
            },
            price: {
                type: Number,
                required: true
            },
            deliveryStatus: {
                type: String,
                enum: ['pending', 'shipped', 'delivered'],
                default: 'pending'
            }
        }
    ]
    ,
    totalAmount: Number,
    shippingAddress: {
        type: String,
        required: [true, 'Shipping address is required']
    },
    status: {
        type: String,
        enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    },
    paymentStatus: {
        type: String,
        enum: ['Unpaid', 'Paid'],
        default: 'Unpaid'
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);