const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate, authorizeRoles('super_admin'));

router.get('/dashboard', adminController.getDashboard);

router.get('/users', adminController.listUsers);
router.post(
  '/users',
  [
    body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('role').optional().isIn(['customer', 'agency']),
  ],
  validateRequest,
  adminController.createUser
);
router.put(
  '/users/:id',
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
    body('email').optional().isEmail().normalizeEmail(),
    body('role').optional().isIn(['customer', 'agency']),
    body('status').optional().isIn(['active', 'suspended']),
  ],
  validateRequest,
  adminController.updateUser
);

router.get('/plans', adminController.listPlans);
router.put('/plans/:id', adminController.updatePlan);

router.get('/subscriptions', adminController.listSubscriptions);

router.get('/coupons', adminController.listCoupons);
router.post(
  '/coupons',
  [
    body('code').trim().isLength({ min: 3, max: 50 }).withMessage('Coupon code is required.'),
    body('discountValue').isFloat({ gt: 0 }).withMessage('Discount value must be greater than 0.'),
  ],
  validateRequest,
  adminController.createCoupon
);
router.delete('/coupons/:id', adminController.deleteCoupon);

module.exports = router;
