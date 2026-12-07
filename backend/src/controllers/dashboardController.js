const { pool } = require('../config/db');
const UserModel = require('../models/userModel');

async function getOverview(req, res, next) {
  try {
    const userId = req.user.id;
    const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM

    const [
      [contentRows],
      [imageRows],
      [postStatusRows],
      [usageRows],
      [platformRows],
      [businessRows],
      [recentPosts],
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM generated_contents WHERE user_id = ?', [userId]),
      pool.query('SELECT COUNT(*) AS total FROM generated_images WHERE user_id = ?', [userId]),
      pool.query(
        `SELECT status, COUNT(*) AS count
         FROM scheduled_posts
         WHERE user_id = ?
         GROUP BY status`,
        [userId]
      ),
      pool.query(
        `SELECT usage_type, COALESCE(SUM(credits_used), 0) AS used
         FROM ai_usage
         WHERE user_id = ? AND billing_period = ?
         GROUP BY usage_type`,
        [userId, currentPeriod]
      ),
      pool.query(
        `SELECT platform, COUNT(*) AS count
         FROM generated_contents
         WHERE user_id = ?
         GROUP BY platform`,
        [userId]
      ),
      pool.query(
        'SELECT id, business_name, business_category, primary_color, secondary_color, is_default FROM business_profiles WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
        [userId]
      ),
      pool.query(
        `SELECT id, platform, title, status, scheduled_at, created_at
         FROM scheduled_posts
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 5`,
        [userId]
      ),
    ]);

    const statusMap = { draft: 0, scheduled: 0, published: 0, failed: 0 };
    for (const row of postStatusRows) {
      statusMap[row.status] = Number(row.count);
    }

    const usageMap = { content: 0, poster: 0, hashtag: 0, assistant: 0 };
    for (const row of usageRows) {
      usageMap[row.usage_type] = Number(row.used);
    }

    const subscription = await UserModel.getActiveSubscription(userId);
    const platforms = ['instagram', 'facebook', 'linkedin', 'youtube', 'x'].map((p) => {
      const found = platformRows.find((r) => r.platform === p);
      return {
        platform: p.charAt(0).toUpperCase() + p.slice(1),
        posts: found ? Number(found.count) : 0,
      };
    });

    return res.json({
      success: true,
      data: {
        kpis: {
          totalGeneratedPosts: Number(contentRows[0]?.total || 0),
          totalGeneratedPosters: Number(imageRows[0]?.total || 0),
          scheduledPosts: statusMap.scheduled,
          publishedPosts: statusMap.published,
          failedPosts: statusMap.failed,
          draftPosts: statusMap.draft,
          businessProfiles: businessRows.length,
        },
        credits: {
          billingPeriod: currentPeriod,
          contentUsed: usageMap.content,
          contentLimit: subscription?.ai_content_limit || 30,
          posterUsed: usageMap.poster,
          posterLimit: subscription?.ai_poster_limit || 10,
        },
        platformActivity: platforms,
        businesses: businessRows,
        recentPosts,
        subscription,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getOverview };
