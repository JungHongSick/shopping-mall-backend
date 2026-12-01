const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const requireAuth = require('../middlewares/auth.middleware');

router.post('/register', userController.registerUser);
router.post('/login', userController.userLogin);
router.get('/me', requireAuth.requireAuth, userController.getMe);
router.post('/logout', requireAuth.requireAuth, userController.userLogout);

module.exports = router;