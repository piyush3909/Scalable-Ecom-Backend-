

const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.addToCart = catchAsync(async (req, res, next) => {
    const { productId, quantity } = req.body;
    const userId = req.user.id;

    //  Validate product and get price
    const product = await Product.findById(productId);
    if (!product) return next(new AppError('Product not found', 404));

    //  Find or Create Cart
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
        cart = await Cart.create({ user: userId, items: [], totalPrice: 0 });
    }

    //  Update Items Array
    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
        cart.items[itemIndex].quantity += (quantity || 1);
    } else {
        cart.items.push({ product: productId, quantity: quantity || 1 });
    }

    // Recalculate Total Price
    const populatedCart = await cart.populate('items.product');
    
    cart.totalPrice = populatedCart.items.reduce((acc, item) => {
        return acc + (item.quantity * item.product.price);
    }, 0);

    await cart.save();

    res.status(200).json({
        status: 'success',
        data: { cart }
    });
});

exports.getCart = catchAsync(async (req, res, next) => {
    // Deep population to get all product details
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart) {
        return res.status(200).json({
            status: 'success',
            results: 0,
            data: { items: [], totalPrice: 0 }
        });
    }

    res.status(200).json({
        status: 'success',
        data: { cart }
    });
});

exports.removeItemFromCart = catchAsync(async (req, res, next) => {
    const userId = req.user.id;
    const { productId } = req.body;

    let cart = await Cart.findOne({ user: userId });
    if (!cart) return next(new AppError('Cart not found', 404));

    // Filter out the product
    cart.items = cart.items.filter(item => item.product.toString() !== productId);

    // Recalculate price
    const populatedCart = await cart.populate('items.product');
    cart.totalPrice = populatedCart.items.reduce((acc, item) => {
        return acc + (item.quantity * item.product.price);
    }, 0);

    await cart.save();

    res.status(200).json({
        status: 'success',
        data: { cart }
    });
});