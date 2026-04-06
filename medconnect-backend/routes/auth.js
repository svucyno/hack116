const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', authenticate, authController.getProfile);
router.get('/users', authenticate, authorize('admin'), authController.getAllUsers);
router.put('/users/:userId/role', authenticate, authorize('admin'), authController.updateUserRole);

module.exports = router;