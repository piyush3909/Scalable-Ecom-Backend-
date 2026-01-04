const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// mergeParams: true is CRITICAL to access productId from the parent route
const router = express.Router({ mergeParams: true });

router
    .route('/')
    .get(reviewController.getAllReviews)
    .post(
        protect,
        restrictTo('user'),
        reviewController.createReview
    );

module.exports = router;