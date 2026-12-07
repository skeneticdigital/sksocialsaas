const express = require('express');
const { body } = require('express-validator');
const aiController = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();
router.use(authenticate);

router.get('/contents', aiController.listGeneratedContents);
router.delete('/contents/:id', aiController.deleteGeneratedContent);
router.post(
  '/generate-content',
  [body('topic').trim().isLength({ min: 2 }).withMessage('Topic is required.')],
  validateRequest,
  aiController.generateContent
);

router.post(
  '/generate-hashtags',
  [body('topic').trim().isLength({ min: 2 }).withMessage('Topic is required.')],
  validateRequest,
  aiController.generateHashtags
);

router.get('/conversations', aiController.listConversations);
router.get('/conversations/:id/messages', aiController.getConversationMessages);
router.post(
  '/marketing-assistant',
  [body('message').trim().isLength({ min: 2 }).withMessage('Message is required.')],
  validateRequest,
  aiController.marketingAssistant
);

module.exports = router;
