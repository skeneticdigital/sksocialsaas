const { pool } = require('../config/db');
const BusinessModel = require('../models/businessModel');
const UserModel = require('../models/userModel');

async function callGeminiText(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error (${response.status})`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function checkAndRecordUsage(userId, businessProfileId, usageType) {
  const period = new Date().toISOString().slice(0, 7);
  const subscription = await UserModel.getActiveSubscription(userId);
  const limit =
    usageType === 'poster'
      ? subscription?.ai_poster_limit || 10
      : subscription?.ai_content_limit || 30;

  const [rows] = await pool.query(
    `SELECT COALESCE(SUM(credits_used), 0) AS used
     FROM ai_usage
     WHERE user_id = ? AND billing_period = ? AND usage_type = ?`,
    [userId, period, usageType]
  );

  const used = Number(rows[0]?.used || 0);
  if (used >= limit) {
    const err = new Error(`Monthly ${usageType} credit limit (${limit}) reached. Upgrade your plan.`);
    err.statusCode = 403;
    throw err;
  }

  await pool.query(
    `INSERT INTO ai_usage (user_id, business_profile_id, usage_type, credits_used, billing_period, model_used)
     VALUES (?, ?, ?, 1, ?, ?)`,
    [
      userId,
      businessProfileId || null,
      usageType,
      period,
      process.env.GEMINI_API_KEY ? 'gemini-2.0-flash' : 'structured-fallback',
    ]
  );
}

async function generateContent(req, res, next) {
  try {
    const {
      businessProfileId,
      platform = 'instagram',
      contentType = 'Promotional Post',
      topic,
      productDetails = '',
      targetAudience = '',
      language = 'English',
      tone = 'Professional',
      captionLength = 'medium',
    } = req.body;

    const business = businessProfileId
      ? await BusinessModel.findByIdAndUser(businessProfileId, req.user.id)
      : (await BusinessModel.findAllByUser(req.user.id))[0];

    if (!business) {
      return res.status(400).json({
        success: false,
        message: 'Please create a Business Profile first.',
      });
    }

    await checkAndRecordUsage(req.user.id, business.id, 'content');

    const prompt = `You are a senior social media copywriter. Return ONLY valid JSON with keys: headline, mainCaption, callToAction, hashtags (array of 8 strings with #), emojis (array of 5 emojis), alternatives (array of 2 short alternative captions).
Business: ${business.business_name} (${business.business_category})
Description: ${business.business_description || ''}
Platform: ${platform}
Content Type: ${contentType}
Topic: ${topic}
Product/Service: ${productDetails || business.products_services || ''}
Audience: ${targetAudience || business.target_audience || 'General'}
Language: ${language}
Tone: ${tone}
Length: ${captionLength}`;

    let parsed = null;
    try {
      const raw = await callGeminiText(prompt);
      if (raw) {
        const cleaned = raw.replace(/```json|```/g, '').trim();
        parsed = JSON.parse(cleaned);
      }
    } catch {
      parsed = null;
    }

    if (!parsed) {
      const brand = business.business_name;
      const tagBase = brand.replace(/[^a-zA-Z0-9]/g, '');
      parsed = {
        headline: `${topic} — Exclusive from ${brand}`,
        mainCaption: `Discover ${topic} with ${brand}! ${
          productDetails ? `${productDetails}. ` : ''
        }Crafted for ${targetAudience || business.target_audience || 'our valued community'} in a ${tone.toLowerCase()} style tailored for ${platform}.`,
        callToAction: `Visit ${business.website || brand} today or DM us to get started!`,
        hashtags: [
          `#${tagBase}`,
          `#${platform}`,
          `#${business.business_category.replace(/[^a-zA-Z0-9]/g, '')}`,
          '#SocialMediaMarketing',
          '#SmallBusinessGrowth',
          '#TrendingNow',
          '#DigitalMarketing',
          '#SkeneticSocialAI',
        ],
        emojis: ['🚀', '🔥', '✨', '💡', '🎯'],
        alternatives: [
          `Ready for ${topic}? ${brand} brings you the best experience. Tap the link in bio!`,
          `${topic} is here at ${brand}! Tag a friend who needs to see this.`,
        ],
      };
    }

    const [result] = await pool.query(
      `INSERT INTO generated_contents (
        user_id, business_profile_id, platform, content_type, topic,
        product_details, target_audience, language, tone, caption_length,
        headline, main_caption, call_to_action, hashtags_json, emojis_json, alternatives_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        business.id,
        platform.toLowerCase(),
        contentType,
        topic,
        productDetails || null,
        targetAudience || null,
        language,
        tone,
        captionLength,
        parsed.headline,
        parsed.mainCaption,
        parsed.callToAction,
        JSON.stringify(parsed.hashtags || []),
        JSON.stringify(parsed.emojis || []),
        JSON.stringify(parsed.alternatives || []),
      ]
    );

    return res.status(201).json({
      success: true,
      data: {
        id: result.insertId,
        ...parsed,
        aiMode: process.env.GEMINI_API_KEY ? 'gemini' : 'template-preview',
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listGeneratedContents(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT gc.*, bp.business_name
       FROM generated_contents gc
       JOIN business_profiles bp ON bp.id = gc.business_profile_id
       WHERE gc.user_id = ?
       ORDER BY gc.created_at DESC
       LIMIT 20`,
      [req.user.id]
    );
    return res.json({ success: true, data: { contents: rows } });
  } catch (err) {
    return next(err);
  }
}

async function generateHashtags(req, res, next) {
  try {
    const { businessProfileId, businessCategory, topic, platform = 'instagram', targetAudience = '', location = '' } = req.body;
    const cleanTopic = (topic || 'Marketing').replace(/[^a-zA-Z0-9]/g, '');
    const cleanCat = (businessCategory || 'Business').replace(/[^a-zA-Z0-9]/g, '');
    const cleanLoc = (location || 'India').replace(/[^a-zA-Z0-9]/g, '');

    const result = {
      popular: ['#Trending', '#Viral', `#${platform}`, '#ExplorePage', '#InstaGood', '#Marketing'],
      niche: [`#${cleanTopic}`, `#${cleanTopic}Tips`, `#${cleanCat}Life`, `#${cleanCat}Lovers`, '#BrandGrowth'],
      local: [`#${cleanLoc}`, `#${cleanLoc}Business`, `#${cleanLoc}${cleanCat}`, `#SupportLocal${cleanLoc}`],
      industry: [`#${cleanCat}`, `#${cleanCat}India`, '#DigitalMarketing', '#SmallBusinessOwner', '#Entrepreneur'],
    };

    await pool.query(
      `INSERT INTO hashtag_history (
        user_id, business_profile_id, business_category, topic, platform,
        target_audience, location, popular_json, niche_json, local_json, industry_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        businessProfileId || null,
        businessCategory || null,
        topic,
        platform,
        targetAudience || null,
        location || null,
        JSON.stringify(result.popular),
        JSON.stringify(result.niche),
        JSON.stringify(result.local),
        JSON.stringify(result.industry),
      ]
    );

    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
}

async function marketingAssistant(req, res, next) {
  try {
    const { conversationId, businessProfileId, message } = req.body;
    const business = businessProfileId
      ? await BusinessModel.findByIdAndUser(businessProfileId, req.user.id)
      : (await BusinessModel.findAllByUser(req.user.id))[0];

    let convId = conversationId;
    if (!convId) {
      const [conv] = await pool.query(
        `INSERT INTO ai_conversations (user_id, business_profile_id, title)
         VALUES (?, ?, ?)`,
        [req.user.id, business?.id || null, message.slice(0, 80)]
      );
      convId = conv.insertId;
    }

    await pool.query(
      'INSERT INTO ai_messages (conversation_id, role, content) VALUES (?, ?, ?)',
      [convId, 'user', message]
    );

    const prompt = `You are Skenetic Social AI Marketing Strategist.
Business context: ${business ? `${business.business_name} (${business.business_category}) — ${business.business_description || ''}, Audience: ${business.target_audience || ''}, Location: ${business.location || ''}` : 'General small business'}.
User question: ${message}
Give a clear, actionable, structured marketing response.`;

    let reply = null;
    try {
      reply = await callGeminiText(prompt);
    } catch {
      reply = null;
    }

    if (!reply) {
      const bName = business?.business_name || 'your brand';
      reply = `Here is a focused marketing plan for **${bName}** regarding "${message}":\n\n1. **Content Pillars (Weekly Mix)**: Share 2 educational tips, 2 product/service spotlights, 1 behind-the-scenes reel, and 1 customer testimonial.\n2. **Hook + CTA Formula**: Open every caption with a bold question or offer, and end with a clear DM/link call-to-action.\n3. **Local & Festival Push**: Schedule posts 3–5 days ahead of upcoming festivals with cohesive brand colors and location hashtags.\n4. **Engagement Routine**: Reply to all comments within 30 minutes and run 1 interactive poll/Q&A story daily.\n\n*(Add GEMINI_API_KEY in backend/.env for live Gemini 2.0 responses.)*`;
    }

    await pool.query(
      'INSERT INTO ai_messages (conversation_id, role, content) VALUES (?, ?, ?)',
      [convId, 'assistant', reply]
    );

    return res.json({
      success: true,
      data: { conversationId: convId, reply },
    });
  } catch (err) {
    return next(err);
  }
}

async function listConversations(req, res, next) {
  try {
    const [conversations] = await pool.query(
      'SELECT * FROM ai_conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 20',
      [req.user.id]
    );
    return res.json({ success: true, data: { conversations } });
  } catch (err) {
    return next(err);
  }
}

async function getConversationMessages(req, res, next) {
  try {
    const convId = Number(req.params.id);
    const [messages] = await pool.query(
      `SELECT m.* FROM ai_messages m
       JOIN ai_conversations c ON c.id = m.conversation_id
       WHERE m.conversation_id = ? AND c.user_id = ?
       ORDER BY m.created_at ASC`,
      [convId, req.user.id]
    );
    return res.json({ success: true, data: { messages } });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  generateContent,
  listGeneratedContents,
  generateHashtags,
  marketingAssistant,
  listConversations,
  getConversationMessages,
};
