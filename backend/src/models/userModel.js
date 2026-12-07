const { pool } = require('../config/db');

const SAFE_USER_COLUMNS = `
  id, full_name, email, phone, avatar_url, role,
  is_email_verified, status, last_login_at, created_at, updated_at
`;

const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase()]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  async create({
    fullName,
    email,
    passwordHash,
    phone = null,
    role = 'customer',
    verificationTokenHash = null,
    verificationExpires = null,
  }) {
    const [result] = await pool.query(
      `INSERT INTO users
        (full_name, email, password_hash, phone, role, email_verification_token, email_verification_expires)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        fullName,
        email.toLowerCase(),
        passwordHash,
        phone,
        role,
        verificationTokenHash,
        verificationExpires,
      ]
    );

    return this.findById(result.insertId);
  },

  async updateProfile(userId, { fullName, phone, avatarUrl }) {
    await pool.query(
      `UPDATE users
       SET full_name = COALESCE(?, full_name),
           phone = COALESCE(?, phone),
           avatar_url = COALESCE(?, avatar_url)
       WHERE id = ?`,
      [fullName ?? null, phone ?? null, avatarUrl ?? null, userId]
    );
    return this.findById(userId);
  },

  async markLastLogin(userId) {
    await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [userId]);
  },

  async verifyEmailByTokenHash(tokenHash) {
    const [rows] = await pool.query(
      `SELECT id FROM users
       WHERE email_verification_token = ?
         AND email_verification_expires > NOW()
       LIMIT 1`,
      [tokenHash]
    );
    if (!rows[0]) return null;

    await pool.query(
      `UPDATE users
       SET is_email_verified = TRUE,
           email_verification_token = NULL,
           email_verification_expires = NULL
       WHERE id = ?`,
      [rows[0].id]
    );
    return this.findById(rows[0].id);
  },

  async setResetPasswordToken(userId, tokenHash, expiresAt) {
    await pool.query(
      `UPDATE users
       SET reset_password_token = ?,
           reset_password_expires = ?
       WHERE id = ?`,
      [tokenHash, expiresAt, userId]
    );
  },

  async resetPasswordByTokenHash(tokenHash, newPasswordHash) {
    const [rows] = await pool.query(
      `SELECT id FROM users
       WHERE reset_password_token = ?
         AND reset_password_expires > NOW()
       LIMIT 1`,
      [tokenHash]
    );
    if (!rows[0]) return null;

    await pool.query(
      `UPDATE users
       SET password_hash = ?,
           reset_password_token = NULL,
           reset_password_expires = NULL
       WHERE id = ?`,
      [newPasswordHash, rows[0].id]
    );
    return this.findById(rows[0].id);
  },

  async getActiveSubscription(userId) {
    const [rows] = await pool.query(
      `SELECT s.*, p.name AS plan_name, p.slug AS plan_slug,
              p.ai_content_limit, p.ai_poster_limit, p.business_profile_limit
       FROM subscriptions s
       INNER JOIN subscription_plans p ON p.id = s.plan_id
       WHERE s.user_id = ?
         AND s.status IN ('active', 'trial')
         AND s.ends_at > NOW()
       ORDER BY s.ends_at DESC
       LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  },

  async assignDefaultTrialSubscription(userId) {
    const [plans] = await pool.query(
      `SELECT id FROM subscription_plans WHERE slug = 'starter' LIMIT 1`
    );
    if (!plans[0]) return null;

    await pool.query(
      `INSERT INTO subscriptions (user_id, plan_id, billing_cycle, status, starts_at, ends_at, auto_renew)
       VALUES (?, ?, 'monthly', 'trial', NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), FALSE)`,
      [userId, plans[0].id]
    );

    return this.getActiveSubscription(userId);
  },
};

module.exports = UserModel;
