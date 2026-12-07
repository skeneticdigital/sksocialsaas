const express = require('express');
const { pool } = require('../config/db');
const BusinessModel = require('../models/businessModel');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [campaigns] = await pool.query(
      `SELECT c.*, bp.business_name
       FROM campaigns c
       JOIN business_profiles bp ON bp.id = c.business_profile_id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: { campaigns } });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { businessProfileId, name, objective, platforms = ['instagram'], description, startDate, endDate, status = 'active' } = req.body;
    const business = businessProfileId
      ? await BusinessModel.findByIdAndUser(businessProfileId, req.user.id)
      : (await BusinessModel.findAllByUser(req.user.id))[0];

    if (!business) {
      return res.status(400).json({ success: false, message: 'Create a Business Profile first.' });
    }

    const [result] = await pool.query(
      `INSERT INTO campaigns
        (user_id, business_profile_id, name, objective, platforms_json, description, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        business.id,
        name,
        objective || 'Brand Awareness',
        JSON.stringify(platforms),
        description || null,
        startDate,
        endDate,
        status,
      ]
    );

    return res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM campaigns WHERE id = ? AND user_id = ?', [
      Number(req.params.id),
      req.user.id,
    ]);
    return res.json({ success: true, message: 'Campaign deleted.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
