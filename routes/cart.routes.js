const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { requireAuth } = require('../middlewares/auth.middleware');


router.post('/', requireAuth, cartController.cartAdd);
router.get('/', requireAuth, cartController.cartList);
router.put('/:id', requireAuth, cartController.cartUpdate);

module.exports = router;