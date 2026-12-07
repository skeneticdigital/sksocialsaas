const express = require('express');
const { pool } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/plans', async (req, res, next) => {
  try {
    const [plans] = await pool.query(
      'SELECT * FROM subscription_plans WHERE is_active = TRUE ORDER BY sort_order ASC'
    );
    return res.json({ success: true, data: { plans } });
  } catch (err) {
    return next(err);
  }
});

router.get('/payments', authenticate, async (req, res, next) => {
  try {
    const [payments] = await pool.query(
      `SELECT pay.*, p.name AS plan_name
       FROM payments pay
       JOIN subscription_plans p ON p.id = pay.plan_id
       WHERE pay.user_id = ?
       ORDER BY pay.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: { payments } });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
