const { pool } = require('../config/db');

const BusinessModel = {
  async findAllByUser(userId) {
    const [rows] = await pool.query(
      `SELECT * FROM business_profiles
       WHERE user_id = ?
       ORDER BY is_default DESC, created_at DESC`,
      [userId]
    );
    return rows;
  },

  async findByIdAndUser(id, userId) {
    const [rows] = await pool.query(
      'SELECT * FROM business_profiles WHERE id = ? AND user_id = ? LIMIT 1',
      [id, userId]
    );
    return rows[0] || null;
  },

  async countByUser(userId) {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS total FROM business_profiles WHERE user_id = ?',
      [userId]
    );
    return Number(rows[0]?.total || 0);
  },

  async create(userId, data) {
    const existingCount = await this.countByUser(userId);
    const isDefault = existingCount === 0 ? true : Boolean(data.isDefault);

    if (isDefault && existingCount > 0) {
      await pool.query(
        'UPDATE business_profiles SET is_default = FALSE WHERE user_id = ?',
        [userId]
      );
    }

    const [result] = await pool.query(
      `INSERT INTO business_profiles (
        user_id, business_name, business_category, business_description,
        website, business_email, contact_number, location,
        target_audience, products_services, brand_logo_url,
        primary_color, secondary_color, preferred_language, brand_tone, is_default
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        data.businessName,
        data.businessCategory,
        data.businessDescription || null,
        data.website || null,
        data.businessEmail || null,
        data.contactNumber || null,
        data.location || null,
        data.targetAudience || null,
        data.productsServices || null,
        data.brandLogoUrl || null,
        data.primaryColor || '#092143',
        data.secondaryColor || '#FFD700',
        data.preferredLanguage || 'English',
        data.brandTone || 'Professional',
        isDefault,
      ]
    );

    return this.findByIdAndUser(result.insertId, userId);
  },

  async update(id, userId, data) {
    const existing = await this.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.isDefault) {
      await pool.query(
        'UPDATE business_profiles SET is_default = FALSE WHERE user_id = ?',
        [userId]
      );
    }

    await pool.query(
      `UPDATE business_profiles
       SET business_name = ?,
           business_category = ?,
           business_description = ?,
           website = ?,
           business_email = ?,
           contact_number = ?,
           location = ?,
           target_audience = ?,
           products_services = ?,
           brand_logo_url = ?,
           primary_color = ?,
           secondary_color = ?,
           preferred_language = ?,
           brand_tone = ?,
           is_default = ?
       WHERE id = ? AND user_id = ?`,
      [
        data.businessName ?? existing.business_name,
        data.businessCategory ?? existing.business_category,
        data.businessDescription !== undefined ? data.businessDescription : existing.business_description,
        data.website !== undefined ? data.website : existing.website,
        data.businessEmail !== undefined ? data.businessEmail : existing.business_email,
        data.contactNumber !== undefined ? data.contactNumber : existing.contact_number,
        data.location !== undefined ? data.location : existing.location,
        data.targetAudience !== undefined ? data.targetAudience : existing.target_audience,
        data.productsServices !== undefined ? data.productsServices : existing.products_services,
        data.brandLogoUrl !== undefined ? data.brandLogoUrl : existing.brand_logo_url,
        data.primaryColor ?? existing.primary_color,
        data.secondaryColor ?? existing.secondary_color,
        data.preferredLanguage ?? existing.preferred_language,
        data.brandTone ?? existing.brand_tone,
        data.isDefault !== undefined ? Boolean(data.isDefault) : existing.is_default,
        id,
        userId,
      ]
    );

    return this.findByIdAndUser(id, userId);
  },

  async setDefault(id, userId) {
    const existing = await this.findByIdAndUser(id, userId);
    if (!existing) return null;

    await pool.query('UPDATE business_profiles SET is_default = FALSE WHERE user_id = ?', [userId]);
    await pool.query(
      'UPDATE business_profiles SET is_default = TRUE WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return this.findByIdAndUser(id, userId);
  },

  async remove(id, userId) {
    const [result] = await pool.query(
      'DELETE FROM business_profiles WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = BusinessModel;
