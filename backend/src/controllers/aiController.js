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
      generationConfig: { temperature: 0.9 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error (${response.status})`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

function buildUniqueFallbackContent({
  business,
  platform,
  contentType,
  topic,
  productDetails,
  targetAudience,
  tone,
  captionLength,
}) {
  const brand = business.business_name;
  const category = business.business_category || 'Business';
  const location = business.location || 'your city';
  const audience = targetAudience || business.target_audience || 'our community';
  const details = productDetails || business.products_services || '';
  const site = business.website || brand;
  const tagBase = brand.replace(/[^a-zA-Z0-9]/g, '');
  const catTag = category.replace(/[^a-zA-Z0-9]/g, '');
  const locTag = location.split(',')[0].replace(/[^a-zA-Z0-9]/g, '');

  const variants = [
    {
      headline: `Why Everyone in ${location} Is Talking About ${topic}`,
      mainCaption: `Looking for ${topic}? At ${brand}, we designed this specifically for ${audience}. ${
        details ? `${details}. ` : ''
      }Experience ${category.toLowerCase()} excellence with a ${tone.toLowerCase()} touch that truly stands out on ${platform}.`,
      callToAction: `Tap ${site} or send us a quick DM today to claim yours!`,
    },
    {
      headline: `${topic}: Your Next Smart Move with ${brand}`,
      mainCaption: `Stop settling for ordinary. ${brand} brings you ${topic} — built around what ${audience} actually want. ${
        details ? `Highlights: ${details}. ` : ''
      }Whether you're just exploring or ready to act, our team in ${location} is here to help.`,
      callToAction: `Comment "INFO" below or visit ${site} to book now.`,
    },
    {
      headline: `Big News from ${brand} — ${topic} Is Here!`,
      mainCaption: `We listened to ${audience} and crafted something special: ${topic}. ${
        details ? `${details}. ` : ''
      }Trusted across ${location} for quality ${category.toLowerCase()}, ${brand} makes every detail count.`,
      callToAction: `Save this post and reach out to ${brand} via ${site} today!`,
    },
    {
      headline: `Ready to Upgrade? Discover ${topic} at ${brand}`,
      mainCaption: `Here's a quick ${contentType.toLowerCase()} update for ${audience}: ${topic} is now live! ${
        details ? `${details}. ` : ''
      }Join hundreds of happy customers in ${location} who choose ${brand} first.`,
      callToAction: `Click the link at ${site} or call us to get started.`,
    },
    {
      headline: `3 Reasons ${audience} Love ${topic} from ${brand}`,
      mainCaption: `1. Tailored quality from ${brand}.\n2. Designed for ${audience} in ${location}.\n3. ${
        details || `Unmatched ${category.toLowerCase()} value and support.`
      }\n\nDon't miss out on ${topic}!`,
      callToAction: `Share this with a friend and visit ${site} now.`,
    },
    {
      headline: `Don't Miss Out: ${topic} by ${brand}`,
      mainCaption: `Great opportunities don't wait! ${brand} is bringing ${topic} directly to ${audience}. ${
        details ? `${details}. ` : ''
      }Connect with us on ${platform} and see why ${location} trusts ${brand}.`,
      callToAction: `DM "${tagBase.toUpperCase()}" or visit ${site} right away!`,
    },
  ];

  const picked = variants[Math.floor(Math.random() * variants.length)];
  const alt1 = variants[(variants.indexOf(picked) + 1) % variants.length];
  const alt2 = variants[(variants.indexOf(picked) + 2) % variants.length];

  let mainCaption = picked.mainCaption;
  if (captionLength === 'short') {
    mainCaption = mainCaption.split('. ').slice(0, 2).join('. ') + '.';
  } else if (captionLength === 'long') {
    mainCaption += `\n\nAt ${brand}, we believe ${audience} deserve reliable results, transparent service, and memorable experiences every single time.`;
  }

  return {
    headline: picked.headline,
    mainCaption,
    callToAction: picked.callToAction,
    hashtags: [
      `#${tagBase}`,
      `#${catTag}`,
      locTag ? `#${locTag}` : '#LocalBusiness',
      `#${platform}`,
      `#${contentType.replace(/[^a-zA-Z0-9]/g, '')}`,
      '#BrandGrowth',
      '#DigitalMarketing',
      '#SkeneticSocialAI',
    ],
    emojis: ['🚀', '🔥', '💡', '🎯', '✅'],
    alternatives: [alt1.mainCaption, alt2.mainCaption],
  };
}

function buildSmartAssistantReply(business, message) {
  const q = message.toLowerCase();
  const name = business?.business_name || 'your business';
  const category = business?.business_category || 'your industry';
  const location = business?.location || 'your local area';
  const audience = business?.target_audience || 'your target customers';
  const products = business?.products_services || 'your core offerings';
  const site = business?.website || 'your website';

  if (q.includes('30 day') || q.includes('30-day') || q.includes('calendar') || q.includes('content idea')) {
    return `Here is a tailored **30-Day Content Blueprint for ${name} (${category})**:\n\n` +
      `**Week 1 — Awareness & Trust**\n` +
      `• Day 1–2: Introduce ${name}'s story & why ${audience} in ${location} choose you.\n` +
      `• Day 3–4: Spotlight your top offering (${products}) with a clean poster.\n` +
      `• Day 5–7: Quick educational tip / FAQ reel answering the #1 customer question.\n\n` +
      `**Week 2 — Social Proof & Engagement**\n` +
      `• Day 8–10: Customer testimonial carousel + behind-the-scenes team post.\n` +
      `• Day 11–14: Interactive poll/Q&A story + myth-vs-fact post about ${category}.\n\n` +
      `**Week 3 — Offers & Lead Generation**\n` +
      `• Day 15–18: Limited-time offer poster with strong CTA to ${site} or DM.\n` +
      `• Day 19–21: Comparison post showing why ${name} delivers better value.\n\n` +
      `**Week 4 — Community & Conversion**\n` +
      `• Day 22–26: Local ${location} highlight + festive/seasonal greeting.\n` +
      `• Day 27–30: Monthly recap + "Book / Order before month-end" urgency post.`;
  }

  if (q.includes('festival') || q.includes('diwali') || q.includes('pongal') || q.includes('holiday')) {
    return `**Festival Marketing Plan for ${name} (${location})**:\n\n` +
      `1. **7 Days Before (Teaser)**: Post a countdown poster in your brand colors announcing an exclusive festive bundle on ${products}.\n` +
      `2. **3 Days Before (Early-Bird Offer)**: Launch a limited-slot discount for ${audience} with a clear DM/WhatsApp CTA.\n` +
      `3. **Festival Day (Warm Greeting)**: Publish a high-impact branded greeting poster (no hard selling — focus on goodwill and local ${location} pride).\n` +
      `4. **Post-Festival (Last Chance)**: Run a 48-hour "Festive Finale" reminder linking to ${site}.`;
  }

  if (q.includes('engagement') || q.includes('followers') || q.includes('reach') || q.includes('viral')) {
    return `**How to Boost Engagement & Reach for ${name}**:\n\n` +
      `1. **3-Second Hook Rule**: Start every ${category} post with a bold question or relatable problem faced by ${audience}.\n` +
      `2. **Saveable Carousels**: Create "Top 5 Tips" or checklist carousels — saves and shares boost Instagram & LinkedIn reach 3x more than likes.\n` +
      `3. **Local Geo-Tagging**: Always tag ${location} and mix 4 local hashtags with 4 niche ${category} hashtags.\n` +
      `4. **Comment-to-DM Funnel**: Ask viewers to comment a keyword (e.g. "GUIDE" or "OFFER") to receive details about ${products}.`;
  }

  if (q.includes('lead') || q.includes('sales') || q.includes('promote') || q.includes('ad') || q.includes('budget')) {
    return `**High-Converting Promotion & Lead Strategy for ${name}**:\n\n` +
      `1. **Lead Magnet Offer**: Pair ${products} with a free consultation, sample, or first-time discount for ${audience}.\n` +
      `2. **Platform Split**: Use Instagram/Facebook Reels for local discovery in ${location}, and LinkedIn/WhatsApp for direct inquiries.\n` +
      `3. **Landing CTA**: Send every post directly to ${site} or a single-tap WhatsApp inquiry.\n` +
      `4. **Retargeting Cadence**: Repost your best-performing testimonial every 10 days with a fresh headline in AI Content Studio.`;
  }

  return `**Custom Strategy for ${name} (${category})** — addressing "${message}":\n\n` +
    `• **Audience Focus**: Speak directly to ${audience} in ${location} using clear benefits of ${products}.\n` +
    `• **Actionable Next Step**: Create 1 educational post, 1 promotional poster in AI Poster Studio, and 1 testimonial this week.\n` +
    `• **Conversion Hook**: Close every post with a direct CTA to ${site} or DM for instant inquiries.\n` +
    `• **Consistency**: Schedule at least 4 posts/week in your Content Calendar during peak evening hours (6:30 PM – 8:30 PM IST).\n\n` +
    `Want me to turn this into a 30-day calendar, festival plan, or ad copy? Just ask!`;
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
      process.env.GEMINI_API_KEY ? 'gemini-2.0-flash' : 'multi-angle-engine',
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

    const prompt = `You are a senior social media copywriter. Variation seed: ${Date.now()}-${Math.random()}. Return ONLY valid JSON with keys: headline, mainCaption, callToAction, hashtags (array of 8 strings with #), emojis (array of 5 emojis), alternatives (array of 2 short alternative captions). Make this version fresh and unique.
Business: ${business.business_name} (${business.business_category})
Description: ${business.business_description || ''}
Location: ${business.location || ''}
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
      parsed = buildUniqueFallbackContent({
        business,
        platform,
        contentType,
        topic,
        productDetails,
        targetAudience,
        tone,
        captionLength,
      });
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
        aiMode: process.env.GEMINI_API_KEY ? 'gemini' : 'multi-angle-engine',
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
       LIMIT 30`,
      [req.user.id]
    );
    return res.json({ success: true, data: { contents: rows } });
  } catch (err) {
    return next(err);
  }
}

async function deleteGeneratedContent(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query(
      'DELETE FROM generated_contents WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Generated post not found.' });
    }
    return res.json({ success: true, message: 'Generated post deleted.' });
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

    const prompt = `You are Skenetic Social AI Marketing Strategist. Give a unique, specific, actionable response tailored to the user's exact question and business.
Business context: ${business ? `${business.business_name} (${business.business_category}) — ${business.business_description || ''}, Products: ${business.products_services || ''}, Audience: ${business.target_audience || ''}, Location: ${business.location || ''}, Website: ${business.website || ''}` : 'General small business'}.
User question: ${message}`;

    let reply = null;
    try {
      reply = await callGeminiText(prompt);
    } catch {
      reply = null;
    }

    if (!reply) {
      reply = buildSmartAssistantReply(business, message);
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
  deleteGeneratedContent,
  generateHashtags,
  marketingAssistant,
  listConversations,
  getConversationMessages,
};
