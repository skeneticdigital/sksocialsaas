const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const UserModel = require('../models/userModel');

const SALT_ROUNDS = 12;

async function getDashboard(req, res, next) {
  try {
    const [
      [userStats],
      [subStats],
      [revenueStats],
      [usageStats],
      [recentUsers],
      [planBreakdown],
    ] = await Promise.all([
      pool.query(
        `SELECT
           COUNT(*) AS total_users,
           SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS customers,
           SUM(CASE WHEN role = 'agency' THEN 1 ELSE 0 END) AS agencies,
           SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_users
         FROM users
         WHERE role != 'super_admin'`
      ),
      pool.query(
        `SELECT
           SUM(CASE WHEN status IN ('active', 'trial') AND ends_at > NOW() THEN 1 ELSE 0 END) AS active_subscriptions,
           SUM(CASE WHEN status = 'expired' OR ends_at <= NOW() THEN 1 ELSE 0 END) AS expired_subscriptions
         FROM subscriptions`
      ),
      pool.query(
        `SELECT COALESCE(SUM(final_amount), 0) AS total_revenue,
                COUNT(*) AS paid_count
         FROM payments
         WHERE status = 'paid'`
      ),
      pool.query(
        `SELECT COALESCE(SUM(credits_used), 0) AS total_ai_credits
         FROM ai_usage`
      ),
      pool.query(
        `SELECT id, full_name, email, role, status, is_email_verified, created_at
         FROM users
         WHERE role != 'super_admin'
         ORDER BY created_at DESC
         LIMIT 6`
      ),
      pool.query(
        `SELECT p.name AS plan_name, COUNT(s.id) AS subscribers
         FROM subscription_plans p
         LEFT JOIN subscriptions s ON s.plan_id = p.id AND s.status IN ('active', 'trial')
         GROUP BY p.id, p.name
         ORDER BY p.sort_order ASC`
      ),
    ]);

    return res.json({
      success: true,
      data: {
        kpis: {
          totalUsers: Number(userStats[0]?.total_users || 0),
          customers: Number(userStats[0]?.customers || 0),
          agencies: Number(userStats[0]?.agencies || 0),
          activeUsers: Number(userStats[0]?.active_users || 0),
          activeSubscriptions: Number(subStats[0]?.active_subscriptions || 0),
          expiredSubscriptions: Number(subStats[0]?.expired_subscriptions || 0),
          totalRevenue: Number(revenueStats[0]?.total_revenue || 0),
          paidPayments: Number(revenueStats[0]?.paid_count || 0),
          totalAiCredits: Number(usageStats[0]?.total_ai_credits || 0),
        },
        recentUsers,
        planBreakdown: planBreakdown.map((r) => ({
          name: r.plan_name,
          subscribers: Number(r.subscribers || 0),
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const role = (req.query.role || '').trim();

    let where = "WHERE u.role != 'super_admin'";
    const params = [];

    if (role && ['customer', 'agency'].includes(role)) {
      where += ' AND u.role = ?';
      params.push(role);
    }
    if (search) {
      where += ' AND (u.full_name LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [users] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.status,
              u.is_email_verified, u.last_login_at, u.created_at,
              (SELECT p.name FROM subscriptions s
               JOIN subscription_plans p ON p.id = s.plan_id
               WHERE s.user_id = u.id
               ORDER BY s.ends_at DESC LIMIT 1) AS plan_name
       FROM users u
       ${where}
       ORDER BY u.created_at DESC`,
      params
    );

    return res.json({
      success: true,
      data: { users },
    });
  } catch (err) {
    return next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { fullName, email, password, phone, role } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await UserModel.findByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const normalizedRole = role === 'agency' ? 'agency' : 'customer';

    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, phone, role, is_email_verified, status)
       VALUES (?, ?, ?, ?, ?, TRUE, 'active')`,
      [fullName.trim(), normalizedEmail, passwordHash, phone ? phone.trim() : null, normalizedRole]
    );

    await UserModel.assignDefaultTrialSubscription(result.insertId);
    const user = await UserModel.findById(result.insertId);

    return res.status(201).json({
      success: true,
      message: 'User account created successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const { fullName, email, password, phone, role, status } = req.body;

    const existing = await UserModel.findById(userId);
    if (!existing || existing.role === 'super_admin') {
      return res.status(404).json({
        success: false,
        message: 'Customer or agency account not found.',
      });
    }

    const normalizedEmail = email ? email.trim().toLowerCase() : existing.email;
    if (normalizedEmail !== existing.email) {
      const emailOwner = await UserModel.findByEmail(normalizedEmail);
      if (emailOwner && emailOwner.id !== userId) {
        return res.status(409).json({
          success: false,
          message: 'Another account already uses this email address.',
        });
      }
    }

    const fields = [
      'full_name = ?',
      'email = ?',
      'phone = ?',
      'role = ?',
      'status = ?',
    ];
    const values = [
      fullName ? fullName.trim() : existing.full_name,
      normalizedEmail,
      phone !== undefined ? (phone.trim() || null) : existing.phone,
      role && ['customer', 'agency'].includes(role) ? role : existing.role,
      status && ['active', 'suspended'].includes(status) ? status : existing.status,
    ];

    if (password && password.trim().length > 0) {
      if (password.trim().length < 6) {
        return res.status(422).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      const passwordHash = await bcrypt.hash(password.trim(), SALT_ROUNDS);
      fields.push('password_hash = ?');
      values.push(passwordHash);
    }

    values.push(userId);
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);

    const updated = await UserModel.findById(userId);
    return res.json({
      success: true,
      message: password ? 'User details and password updated.' : 'User details updated.',
      data: { user: updated },
    });
  } catch (err) {
    return next(err);
  }
}

async function listPlans(req, res, next) {
  try {
    const [plans] = await pool.query(
      'SELECT * FROM subscription_plans ORDER BY sort_order ASC, id ASC'
    );
    return res.json({ success: true, data: { plans } });
  } catch (err) {
    return next(err);
  }
}

async function updatePlan(req, res, next) {
  try {
    const planId = Number(req.params.id);
    const {
      name,
      description,
      priceMonthly,
      priceYearly,
      aiContentLimit,
      aiPosterLimit,
      businessProfileLimit,
      isActive,
    } = req.body;

    const [rows] = await pool.query('SELECT * FROM subscription_plans WHERE id = ? LIMIT 1', [planId]);
    if (!rows[0]) {
      return res.status(404).json({ success: false, message: 'Subscription plan not found.' });
    }

    await pool.query(
      `UPDATE subscription_plans
       SET name = ?,
           description = ?,
           price_monthly = ?,
           price_yearly = ?,
           ai_content_limit = ?,
           ai_poster_limit = ?,
           business_profile_limit = ?,
           is_active = ?
       WHERE id = ?`,
      [
        name ?? rows[0].name,
        description !== undefined ? description : rows[0].description,
        priceMonthly ?? rows[0].price_monthly,
        priceYearly ?? rows[0].price_yearly,
        aiContentLimit ?? rows[0].ai_content_limit,
        aiPosterLimit ?? rows[0].ai_poster_limit,
        businessProfileLimit ?? rows[0].business_profile_limit,
        isActive !== undefined ? Boolean(isActive) : rows[0].is_active,
        planId,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM subscription_plans WHERE id = ? LIMIT 1', [planId]);
    return res.json({
      success: true,
      message: 'Subscription plan updated successfully.',
      data: { plan: updated[0] },
    });
  } catch (err) {
    return next(err);
  }
}

async function listSubscriptions(req, res, next) {
  try {
    const [subscriptions] = await pool.query(
      `SELECT s.*, u.full_name, u.email, u.role, p.name AS plan_name
       FROM subscriptions s
       JOIN users u ON u.id = s.user_id
       JOIN subscription_plans p ON p.id = s.plan_id
       ORDER BY s.created_at DESC`
    );

    const [payments] = await pool.query(
      `SELECT pay.*, u.full_name, u.email, p.name AS plan_name
       FROM payments pay
       JOIN users u ON u.id = pay.user_id
       JOIN subscription_plans p ON p.id = pay.plan_id
       ORDER BY pay.created_at DESC
       LIMIT 50`
    );

    return res.json({
      success: true,
      data: { subscriptions, payments },
    });
  } catch (err) {
    return next(err);
  }
}

async function listCoupons(req, res, next) {
  try {
    const [coupons] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    return res.json({ success: true, data: { coupons } });
  } catch (err) {
    return next(err);
  }
}

async function createCoupon(req, res, next) {
  try {
    const { code, discountType, discountValue, maxUses, validUntil } = req.body;
    const [result] = await pool.query(
      `INSERT INTO coupons (code, discount_type, discount_value, max_uses, valid_until, is_active)
       VALUES (?, ?, ?, ?, ?, TRUE)`,
      [
        code.trim().toUpperCase(),
        discountType === 'fixed' ? 'fixed' : 'percentage',
        Number(discountValue),
        maxUses ? Number(maxUses) : null,
        validUntil || null,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM coupons WHERE id = ? LIMIT 1', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Coupon created successfully.',
      data: { coupon: rows[0] },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Coupon code already exists.' });
    }
    return next(err);
  }
}

async function deleteCoupon(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM coupons WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Coupon deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  listUsers,
  createUser,
  updateUser,
  listPlans,
  updatePlan,
  listSubscriptions,
  listCoupons,
  createCoupon,
  deleteCoupon,
};
