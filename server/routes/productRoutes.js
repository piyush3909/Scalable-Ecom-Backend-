const express = require('express');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { validateProduct } = require('../middlewares/validator');
const { uploadProductImage } = require('../middlewares/uploadMiddleware');
const reviewRouter = require('./reviewRoutes');

const router = express.Router();

router.use('/:productId/reviews', reviewRouter);

router.get('/', productController.getAllProducts);

router
    .route('/')
    .post(
        protect,
        restrictTo('seller', 'admin'),
        uploadProductImage,
        validateProduct,
        productController.createProduct
    );
router.get(
    "/my-products",
    protect,
    restrictTo("seller", "admin"),
    productController.getMyProducts
);


router
    .route('/:id')
    .get(productController.getProduct)
    .patch(
        protect,
        restrictTo('seller', 'admin'),
        uploadProductImage,
        productController.updateProduct
    )
    .delete(
        protect,
        restrictTo('seller', 'admin'),
        productController.deleteProduct
    );

module.exports = router;