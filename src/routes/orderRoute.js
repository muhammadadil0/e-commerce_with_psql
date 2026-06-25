const express = require('express')
const orderController = require('../controllers/orderController')
const authMiddleware = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
const router = express.Router()

router.post('/', authMiddleware, orderController.createOrder)
router.get('/', authMiddleware, adminMiddleware.isAdmin, orderController.getOrders)
router.get('/mine', authMiddleware, orderController.getMyOrders)
router.get('/:id', authMiddleware, orderController.getOrderById)

module.exports = router
