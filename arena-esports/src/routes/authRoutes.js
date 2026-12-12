const express = require('express');
const { register, login, getProfile, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.post('/register', requireFields(['username', 'email', 'password']), register);
router.post('/login', requireFields(['email', 'password']), login);
router.get('/profile', protect, getProfile);
router.post('/logout', protect, logout);

module.exports = router;
