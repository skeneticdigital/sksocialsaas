const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

router.post(
  '/register',
  authLimiter,
  [
    body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be 2-120 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long.'),
    body('role')
      .optional()
      .isIn(['customer', 'agency'])
      .withMessage('Role must be customer or agency.'),
    body('phone').optional().isLength({ max: 30 }).withMessage('Phone number is too long.'),
  ],
  validateRequest,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  authController.login
);

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().normalizeEmail().withMessage('Valid email is required.')],
  validateRequest,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  [
    body('token').notEmpty().withMessage('Reset token is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long.'),
  ],
  validateRequest,
  authController.resetPassword
);

router.post('/verify-email', authController.verifyEmail);
router.get('/verify-email', authController.verifyEmail);

router.get('/me', authenticate, authController.getMe);

router.put(
  '/me',
  authenticate,
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
    body('phone').optional().trim().isLength({ max: 30 }),
    body('avatarUrl').optional().trim().isLength({ max: 500 }),
  ],
  validateRequest,
  authController.updateMe
);

module.exports = router;
