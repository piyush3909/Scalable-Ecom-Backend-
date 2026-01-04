const Review = require('../models/reviewModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.createReview = catchAsync(async (req, res, next) => {
    // Allow nested routes (get product ID from URL if not in body)
    if (!req.body.product) req.body.product = req.params.productId;
    
    // The user ID comes from the 'protect' middleware
    if (!req.body.user) req.body.user = req.user.id;

    const newReview = await Review.create(req.body);

    res.status(201).json({
        status: 'success',
        data: { review: newReview }
    });
});

exports.getAllReviews = catchAsync(async (req, res, next) => {
    let filter = {};
    // If there's a productId in the URL, only find reviews for that product
    if (req.params.productId) filter = { product: req.params.productId };

    const reviews = await Review.find(filter);

    res.status(200).json({
        status: 'success',
        results: reviews.length,
        data: { reviews }
    });
});