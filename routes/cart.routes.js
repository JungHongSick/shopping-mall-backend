const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { requireAuth } = require('../middlewares/auth.middleware');


router.post('/', cartController.cartAdd);
router.get('/', requireAuth, cartController.cartList);

module.exports = router;