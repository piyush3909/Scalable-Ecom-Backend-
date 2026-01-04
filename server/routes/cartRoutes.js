

const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(cartController.getCart)
    .post(cartController.addToCart)
    .delete(cartController.removeItemFromCart);

module.exports = router;