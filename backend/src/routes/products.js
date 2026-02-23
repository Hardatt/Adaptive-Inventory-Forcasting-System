const express = require('express');
const router = express.Router();

const {
  createProduct, getAllProducts, getProductById,
  updateProduct, deleteProduct, getLowStockProducts,
} = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const validate = require('../middleware/validate');
const { createProductRules, updateProductRules } = require('../validators/productValidator');

router.use(authenticate);

router.get('/', getAllProducts);
router.get('/low-stock', getLowStockProducts);
router.get('/:id', getProductById);

// ADMIN only
router.post('/', requireRole('ADMIN'), createProductRules, validate, createProduct);
router.put('/:id', requireRole('ADMIN'), updateProductRules, validate, updateProduct);
router.delete('/:id', requireRole('ADMIN'), deleteProduct);

module.exports = router;
