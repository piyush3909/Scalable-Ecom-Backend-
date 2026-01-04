


const express = require('express');
const orderController = require('../controllers/orderController');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const userController = require('../controllers/userController');

const router = express.Router();

router.use(protect);
router.use(restrictTo('admin'));

//  ANALYTICS & DASHBOARD
router.get('/stats', orderController.getAdminStats);

// Uses the stock threshold logic in your productController
router.get('/inventory-report', productController.getInventoryStatus);

//  GLOBAL ORDER MANAGEMENT
router.get('/all-orders', orderController.getMyOrders); 

//  PRODUCT OVERSIGHT
router.delete('/products/:id', productController.deleteProduct);

// FOR USER MANAGEMENT
router.get('/users', userController.getAllUsers);
router.patch('/users/:id', userController.updateUser);
module.exports = router;