const express = require('express')
const authController = require('../controllers/authController')
const authMiddleware = require('../middleware/authMiddleware')
const router = express.Router()

   router.post('/',authController.createUser)
   router.post('/login',authController.login)
   router.get('/profile',authMiddleware,authController.getProfile)

module.exports = router;