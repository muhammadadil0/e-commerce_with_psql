const express = require('express')
const authMiddleware = require('../middleware/authMiddleware')
const productController = require('../controllers/productController')
const adminMiddleware = require('../middleware/adminMiddleware')
const router = express.Router()

router.post('/', authMiddleware, adminMiddleware.isAdmin, productController.createProduct)
router.get('/', productController.getProduct)
router.get('/:id', productController.getProductById)
router.put('/:id', authMiddleware, adminMiddleware.isAdmin, productController.updateProduct)
router.delete('/:id', authMiddleware, adminMiddleware.isAdmin, productController.deleteProduct)

module.exports = router
