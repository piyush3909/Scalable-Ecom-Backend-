
const express = require('express');
const orderController = require('../controllers/orderController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const {slidingWindowLimiter} = require('../middlewares/rateLimiter')

const router = express.Router();

// Only logged-in users can place or view orders
router.use(protect);

router.post('/checkout', slidingWindowLimiter(30,10), orderController.createOrder);
router.get('/my-orders', slidingWindowLimiter(30,10),orderController.getMyOrders);
router.get(
  '/seller',
  restrictTo('seller','admin'),
  orderController.getSellerOrders
);

router.patch(
  '/:orderId/items/:itemId',
  restrictTo('seller','admin'),
  orderController.updateItemDeliveryStatus
);

router.get(
  '/admin/stats',
  restrictTo('admin'),
  orderController.getAdminStats
);



module.exports = router;