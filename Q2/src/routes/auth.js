const express = require('express');
const c = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', c.register);
router.post('/login', c.login);
router.post('/logout', protect, c.logout);
router.get('/profile', protect, c.getProfile);
router.patch('/profile', protect, c.updateProfile);
router.post('/reset-password', protect, c.resetPassword);

module.exports = router;
