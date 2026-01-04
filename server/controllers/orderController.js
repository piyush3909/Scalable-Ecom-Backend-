const mongoose = require('mongoose');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const Cart = require('../models/cartModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const deriveOrderStatus = (items) => {
  if (items.every(i => i.deliveryStatus === "delivered")) {
    return "Delivered";
  }
  if (items.some(i => i.deliveryStatus === "shipped")) {
    return "Processing";
  }
  return "Pending";
};

exports.createOrder = catchAsync(async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Get the User's Cart
        const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
        if (!cart || cart.items.length === 0) {
            throw new AppError('Your cart is empty', 400);
        }

        // Create the Order
        const order = await Order.create([{
            user: req.user.id,
            items: cart.items.map(item => ({
                product: item.product._id,
                seller: item.product.seller,
                quantity: item.quantity,
                price: item.product.price,
                deliveryStatus: 'pending'
            })),
            totalAmount: cart.totalPrice,
            shippingAddress: req.body.shippingAddress
        }], { session });

        // Update Product Stock 
        for (const item of cart.items) {
            const product = await Product.findById(item.product._id).session(session);
            
            if (product.stock < item.quantity) {
                throw new AppError(`Not enough stock for ${product.name}`, 400);
            }

            product.stock -= item.quantity;
            await product.save({ session });
        }

        // Clear the Cart
        await Cart.findOneAndDelete({ user: req.user.id }).session(session);

        // Commit all changes
        await session.commitTransaction();
        session.endSession();

        res.status(201).json({
            status: 'success',
            data: { order }
        });

    } catch (error) {
        // If anything goes wrong, UNDO everything....we ensure the Atomicity of ACID property
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
});

exports.getMyOrders = catchAsync(async (req, res, next) => {

    const orders = await Order.find({ user: req.user.id })
        .populate({
            path: 'items.product',
            select: 'name image price'
        })
        .sort('-createdAt')

    res.status(200).json({
        status: 'success',
        results: orders.length,
        data: {
            orders
        }
    });
});


exports.getSellerOrders = catchAsync(async (req, res, next) => {
  const orders = await Order.find({
    'items.seller': req.user.id
  })
    .populate('items.product')
    .populate('user');

  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: { orders }
  });
});


exports.updateItemDeliveryStatus = catchAsync(async (req, res, next) => {
  const { orderId, itemId } = req.params;
  const { deliveryStatus } = req.body;

  const order = await Order.findOne({
    _id: orderId,
    "items._id": itemId,
    "items.seller": req.user.id
  });

  if (!order) {
    return next(new AppError("Not authorized", 403));
  }

  const item = order.items.id(itemId);
  item.deliveryStatus = deliveryStatus;

  // DERIVE ORDER STATUS
  order.status = deriveOrderStatus(order.items);

  if (order.status === "Delivered") {
    order.paymentStatus = "Paid";
  }

  await order.save();

  res.status(200).json({
    status: "success",
    data: {
      orderStatus: order.status,
      paymentStatus: order.paymentStatus
    }
  });
});

exports.getAdminStats = catchAsync(async (req, res, next) => {
  const orders = await Order.find();

  const deliveredItems = orders.flatMap(order =>
    order.items.filter(i => i.deliveryStatus === 'delivered')
  );

  const totalRevenue = deliveredItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        totalRevenue,
        totalSales: deliveredItems.length,
        avgOrderValue:
          deliveredItems.length === 0
            ? 0
            : totalRevenue / deliveredItems.length
      }
    }
  });
});
