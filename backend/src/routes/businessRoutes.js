const express = require('express');
const { body } = require('express-validator');
const businessController = require('../controllers/businessController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

const businessValidation = [
  body('businessName')
    .trim()
    .isLength({ min: 2, max: 160 })
    .withMessage('Business name must be 2-160 characters.'),
  body('businessCategory')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Business category is required.'),
  body('businessEmail')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Please enter a valid business email.'),
  body('website')
    .optional({ values: 'falsy' })
    .isLength({ max: 255 })
    .withMessage('Website URL is too long.'),
  body('primaryColor')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('Primary color must be a valid hex code.'),
  body('secondaryColor')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('Secondary color must be a valid hex code.'),
];

router.get('/', businessController.listBusinesses);
router.post('/', businessValidation, validateRequest, businessController.createBusiness);
router.put('/:id', businessValidation, validateRequest, businessController.updateBusiness);
router.patch('/:id/default', businessController.setDefaultBusiness);
router.delete('/:id', businessController.deleteBusiness);

module.exports = router;
