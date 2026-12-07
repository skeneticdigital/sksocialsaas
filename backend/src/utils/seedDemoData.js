const { pool } = require('../config/db');

async function seedDemoData() {
  const [users] = await pool.query(
    "SELECT id FROM users WHERE email = 'demo@skeneticdigital.com' LIMIT 1"
  );
  if (!users[0]) {
    console.log('[DEMO SEED] demo@skeneticdigital.com not found. Run npm run db:seed first.');
    return;
  }
  const userId = users[0].id;

  // 1. Business Profile
  let [profiles] = await pool.query(
    'SELECT id FROM business_profiles WHERE user_id = ? LIMIT 1',
    [userId]
  );
  let businessId = profiles[0]?.id;

  if (!businessId) {
    const [bp] = await pool.query(
      `INSERT INTO business_profiles (
        user_id, business_name, business_category, business_description,
        website, business_email, contact_number, location,
        target_audience, products_services, primary_color, secondary_color,
        preferred_language, brand_tone, is_default
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        userId,
        'Skenetic Brew & Bistro',
        'Restaurant & Cafe',
        'Artisanal specialty coffee roasters and gourmet cafe serving fresh brews, pastries, and healthy bowls.',
        'https://skeneticbistro.in',
        'hello@skeneticbistro.in',
        '+91 98765 43210',
        'Chennai, India',
        'Young professionals, students, coffee lovers, and remote workers',
        'Cold Brew, Espresso Blends, Fresh Pastries, Weekend Brunch Combos',
        '#092143',
        '#FFD700',
        'English',
        'Friendly',
      ]
    );
    businessId = bp.insertId;
    console.log('[DEMO SEED] Created sample business profile.');
  }

  // 2. Sample Generated Contents
  const [existingContents] = await pool.query(
    'SELECT COUNT(*) AS c FROM generated_contents WHERE user_id = ?',
    [userId]
  );
  if (Number(existingContents[0].c) === 0) {
    const samples = [
      [
        'instagram',
        'Promotional Post',
        'Weekend Iced Latte Offer',
        'Beat the Heat with 20% Off Iced Lattes!',
        'Your weekend just got cooler! Enjoy 20% off all handcrafted Iced Lattes at Skenetic Brew & Bistro this Saturday & Sunday.',
        'Drop by our Chennai cafe or order online today!',
      ],
      [
        'facebook',
        'Festival Greeting',
        'Festive Family Combo',
        'Celebrate Together with Sweet Festive Combos',
        'Wishing our wonderful community joy, warmth, and great coffee! Treat your family to our special Festive Pastry & Brew Box.',
        'Pre-order your festive box before Friday!',
      ],
      [
        'linkedin',
        'Business Announcement',
        'Remote Work Friendly Cafe Launch',
        'Introducing High-Speed Co-Working Corners at Skenetic Brew',
        'Looking for a productive workspace with great coffee? We have launched dedicated power-equipped seating and gigabit Wi-Fi for founders and freelancers.',
        'Book your team meetup table via DM.',
      ],
    ];

    for (const [platform, type, topic, headline, caption, cta] of samples) {
      await pool.query(
        `INSERT INTO generated_contents (
          user_id, business_profile_id, platform, content_type, topic,
          headline, main_caption, call_to_action, hashtags_json, emojis_json, alternatives_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          businessId,
          platform,
          type,
          topic,
          headline,
          caption,
          cta,
          JSON.stringify(['#SkeneticBrew', '#ChennaiCafe', '#CoffeeLovers', '#WeekendVibes']),
          JSON.stringify(['☕', '🔥', '🎉']),
          JSON.stringify(['Alternative short caption version ready to copy.']),
        ]
      );
    }
    console.log('[DEMO SEED] Created 3 sample generated posts.');
  }

  // 3. Sample Scheduled Posts
  const [existingPosts] = await pool.query(
    'SELECT COUNT(*) AS c FROM scheduled_posts WHERE user_id = ?',
    [userId]
  );
  if (Number(existingPosts[0].c) === 0) {
    await pool.query(
      `INSERT INTO scheduled_posts
        (user_id, business_profile_id, platform, title, caption, hashtags, scheduled_at, status)
       VALUES
        (?, ?, 'instagram', 'Weekend Iced Latte Promo', 'Enjoy 20% off all Iced Lattes this weekend!', '#ChennaiCafe #IcedLatte', DATE_ADD(NOW(), INTERVAL 2 DAY), 'scheduled'),
        (?, ?, 'facebook', 'Behind the Scenes Roasting', 'Fresh Arabica beans roasted every Tuesday morning.', '#CoffeeRoasters #FreshBrew', DATE_ADD(NOW(), INTERVAL 4 DAY), 'scheduled'),
        (?, ?, 'linkedin', 'Founder Morning Brews', 'Start your Monday standup with Skenetic Brew.', '#StartupLife #Coffee', DATE_SUB(NOW(), INTERVAL 1 DAY), 'published')`,
      [userId, businessId, userId, businessId, userId, businessId]
    );
    console.log('[DEMO SEED] Created 3 sample calendar posts.');
  }

  // 4. Sample Campaigns
  const [existingCampaigns] = await pool.query(
    'SELECT COUNT(*) AS c FROM campaigns WHERE user_id = ?',
    [userId]
  );
  if (Number(existingCampaigns[0].c) === 0) {
    await pool.query(
      `INSERT INTO campaigns
        (user_id, business_profile_id, name, objective, platforms_json, description, start_date, end_date, status)
       VALUES
        (?, ?, 'Summer Cold Brew Launch', 'Lead Generation & Footfall', JSON_ARRAY('instagram', 'facebook'), 'Promote our new Cold Brew range with reels, discount posters, and weekend offers.', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 21 DAY), 'active'),
        (?, ?, 'Festive Gift Box Pre-Orders', 'Sales Conversion', JSON_ARRAY('instagram', 'linkedin'), 'Corporate and family festive gift hampers with early-bird discounts.', DATE_ADD(CURDATE(), INTERVAL 7 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'draft')`,
      [userId, businessId, userId, businessId]
    );
    console.log('[DEMO SEED] Created 2 sample campaigns.');
  }
}

if (require.main === module) {
  seedDemoData()
    .then(() => {
      console.log('[DEMO SEED] Done.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[DEMO SEED] Error:', err.message);
      process.exit(1);
    });
}
