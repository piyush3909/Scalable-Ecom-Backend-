const Product = require('../models/productModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { client } = require('../config/redis');
const { uploadToCloudinary } = require('../utils/cloudinary');

// Helper function to clear product-related cache
const clearProductCache = async () => {
    const keys = await client.keys('products:*');
    if (keys.length > 0) {
        await client.del(keys);
        console.log('Cache invalidated');
    }
};

exports.createProduct = catchAsync(async (req, res, next) => {
    // Handle Image Upload if file exists
    if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer);
        req.body.image = result.secure_url;
    }

    // Link product to seller
    req.body.seller = req.user.id;

    const newProduct = await Product.create(req.body);

    // Invalidate the cache
    await clearProductCache();

    res.status(201).json({
        status: 'success',
        data: { product: newProduct }
    });
});

exports.getAllProducts = catchAsync(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 10;
    const cursor = req.query.cursor || null;

    const cacheKey = `products:${JSON.stringify(req.query)}`;
    const cachedData = await client.get(cacheKey);

    if (cachedData) {
        return res.status(200).json({
            status: 'success',
            source: 'cache',
            ...JSON.parse(cachedData)
        });
    }

    
    const keyword = req.query.keyword
        ? { name: { $regex: req.query.keyword, $options: 'i' } }
        : {};

    
    const queryObj = { ...req.query, ...keyword };
    const excludedFields = ['cursor', 'limit', 'sort', 'fields', 'keyword'];
    excludedFields.forEach(el => delete queryObj[el]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
    const mongoQuery = JSON.parse(queryStr);

    
    if (cursor) {
        mongoQuery._id = { $gt: cursor };
    }

    let query = Product.find(mongoQuery);

    
    if (req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('_id'); 
    }

    query = query.limit(limit + 1); // fetch one extra to check hasMore

    const products = await query;

    const hasMore = products.length > limit;
    if (hasMore) products.pop();

    const nextCursor =
        products.length > 0 ? products[products.length - 1]._id : null;

    const response = {
        status: 'success',
        results: products.length,
        data: { products },
        pagination: {
            hasMore,
            nextCursor
        }
    };

    await client.setEx(cacheKey, 3600, JSON.stringify(response));

    res.status(200).json(response);
});

 
exports.updateProduct = catchAsync(async (req, res, next) => {
    let product = await Product.findById(req.params.id);
    if (!product) return next(new AppError('No product found with that ID', 404));

    // Check Ownership
    if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new AppError('You do not have permission to edit this product', 403));
    }

    // Handle Image Update if a new file is uploaded
    if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer);
        req.body.image = result.secure_url;
    }

    // Update product
    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    await clearProductCache();

    res.status(200).json({
        status: 'success',
        data: { product }
    });
});

exports.deleteProduct = catchAsync(async (req, res, next) => {
    const product = await Product.findById(req.params.id);
    if (!product) return next(new AppError('No product found with that ID', 404));

    if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new AppError('You do not have permission to delete this product', 403));
    }

    await Product.findByIdAndDelete(req.params.id);

    await clearProductCache();

    res.status(204).json({
        status: 'success',
        data: null
    });
});


exports.getProduct = catchAsync(async (req, res, next) => {
    
    const product = await Product.findById(req.params.id);

    if (!product) {
        return next(new AppError('No product found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { product }
    });
});

exports.getInventoryStatus = catchAsync(async (req, res, next) => {
    // Find products where stock is below a certain threshold (e.g 5)
    const lowStockProducts = await Product.find({ stock: { $lt: 5 } })
        .select('name stock price seller')
        .populate('seller', 'name email');

    res.status(200).json({
        status: 'success',
        count: lowStockProducts.length,
        data: { lowStockProducts }
    });
});

exports.getMyProducts = catchAsync(async (req, res, next) => {
  const products = await Product.find({ seller: req.user.id });

  res.status(200).json({
    status: "success",
    results: products.length,
    data: {
      products
    }
  });
});
