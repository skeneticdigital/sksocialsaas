const express = require('express');
const { pool } = require('../config/db');
const BusinessModel = require('../models/businessModel');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [posts] = await pool.query(
      `SELECT sp.*, bp.business_name
       FROM scheduled_posts sp
       JOIN business_profiles bp ON bp.id = sp.business_profile_id
       WHERE sp.user_id = ?
       ORDER BY COALESCE(sp.scheduled_at, sp.created_at) DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: { posts } });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { businessProfileId, platform = 'instagram', title, caption, hashtags, scheduledAt, status = 'scheduled' } = req.body;
    const business = businessProfileId
      ? await BusinessModel.findByIdAndUser(businessProfileId, req.user.id)
      : (await BusinessModel.findAllByUser(req.user.id))[0];

    if (!business) {
      return res.status(400).json({ success: false, message: 'Create a Business Profile first.' });
    }

    const [result] = await pool.query(
      `INSERT INTO scheduled_posts
        (user_id, business_profile_id, platform, title, caption, hashtags, scheduled_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        business.id,
        platform.toLowerCase(),
        title || 'Scheduled Post',
        caption || '',
        hashtags || null,
        scheduledAt || null,
        status,
      ]
    );

    return res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { title, caption, hashtags, platform, scheduledAt, status } = req.body;
    await pool.query(
      `UPDATE scheduled_posts
       SET title = COALESCE(?, title),
           caption = COALESCE(?, caption),
           hashtags = COALESCE(?, hashtags),
           platform = COALESCE(?, platform),
           scheduled_at = COALESCE(?, scheduled_at),
           status = COALESCE(?, status)
       WHERE id = ? AND user_id = ?`,
      [title ?? null, caption ?? null, hashtags ?? null, platform ?? null, scheduledAt ?? null, status ?? null, Number(req.params.id), req.user.id]
    );
    return res.json({ success: true, message: 'Post updated.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM scheduled_posts WHERE id = ? AND user_id = ?', [
      Number(req.params.id),
      req.user.id,
    ]);
    return res.json({ success: true, message: 'Post deleted.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
