const express = require('express')
const categoryController = require('../controllers/categoryController')
const authMiddleware = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
const router = express.Router()

router.post('/', authMiddleware, adminMiddleware.isAdmin, categoryController.createCategory)
router.get('/', categoryController.getCategories)
router.get('/:id', categoryController.getCategoryById)
router.put('/:id', authMiddleware, adminMiddleware.isAdmin, categoryController.updateCategory)
router.delete('/:id', authMiddleware, adminMiddleware.isAdmin, categoryController.deleteCategory)

module.exports = router
