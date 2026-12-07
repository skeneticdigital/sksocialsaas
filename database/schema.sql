-- ============================================================================
-- Skenetic Social AI by Skenetic Digital
-- Complete Relational MySQL Database Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS skenetic_social_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skenetic_social_ai;

-- ----------------------------------------------------------------------------
-- 1. users
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NULL,
  avatar_url VARCHAR(500) NULL,
  role ENUM('super_admin', 'customer', 'agency') NOT NULL DEFAULT 'customer',
  is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  email_verification_token VARCHAR(255) NULL,
  email_verification_expires DATETIME NULL,
  reset_password_token VARCHAR(255) NULL,
  reset_password_expires DATETIME NULL,
  status ENUM('active', 'suspended', 'deleted') NOT NULL DEFAULT 'active',
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_status (status),
  INDEX idx_users_verification_token (email_verification_token),
  INDEX idx_users_reset_token (reset_password_token)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. subscription_plans
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscription_plans (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE,
  description TEXT NULL,
  price_monthly DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  price_yearly DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  ai_content_limit INT UNSIGNED NOT NULL DEFAULT 30,
  ai_poster_limit INT UNSIGNED NOT NULL DEFAULT 10,
  business_profile_limit INT UNSIGNED NOT NULL DEFAULT 1,
  features_json JSON NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. subscriptions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  plan_id INT UNSIGNED NOT NULL,
  billing_cycle ENUM('monthly', 'yearly') NOT NULL DEFAULT 'monthly',
  status ENUM('trial', 'active', 'expired', 'cancelled', 'past_due') NOT NULL DEFAULT 'active',
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
  razorpay_subscription_id VARCHAR(120) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_subscriptions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_subscriptions_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  INDEX idx_subscriptions_user_status (user_id, status),
  INDEX idx_subscriptions_ends_at (ends_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. coupons
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS coupons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  discount_type ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
  discount_value DECIMAL(10, 2) NOT NULL,
  max_uses INT UNSIGNED NULL,
  used_count INT UNSIGNED NOT NULL DEFAULT 0,
  min_order_amount DECIMAL(10, 2) NULL,
  valid_from DATETIME NULL,
  valid_until DATETIME NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. payments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  subscription_id BIGINT UNSIGNED NULL,
  plan_id INT UNSIGNED NOT NULL,
  coupon_id INT UNSIGNED NULL,
  invoice_number VARCHAR(60) NOT NULL UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  final_amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  razorpay_order_id VARCHAR(120) NULL,
  razorpay_payment_id VARCHAR(120) NULL,
  razorpay_signature VARCHAR(255) NULL,
  status ENUM('created', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'created',
  paid_at DATETIME NULL,
  metadata_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_subscription FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL,
  CONSTRAINT fk_payments_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  CONSTRAINT fk_payments_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL,
  INDEX idx_payments_user (user_id),
  INDEX idx_payments_order (razorpay_order_id),
  INDEX idx_payments_status (status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. business_profiles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS business_profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_name VARCHAR(160) NOT NULL,
  business_category VARCHAR(120) NOT NULL,
  business_description TEXT NULL,
  website VARCHAR(255) NULL,
  business_email VARCHAR(191) NULL,
  contact_number VARCHAR(40) NULL,
  location VARCHAR(180) NULL,
  target_audience TEXT NULL,
  products_services TEXT NULL,
  brand_logo_url VARCHAR(500) NULL,
  primary_color VARCHAR(20) NOT NULL DEFAULT '#092143',
  secondary_color VARCHAR(20) NOT NULL DEFAULT '#FFD700',
  preferred_language VARCHAR(60) NOT NULL DEFAULT 'English',
  brand_tone VARCHAR(80) NOT NULL DEFAULT 'Professional',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_business_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_business_profiles_user (user_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. brand_assets
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS brand_assets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  business_profile_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  asset_type ENUM('logo', 'product', 'template', 'banner', 'other') NOT NULL DEFAULT 'other',
  file_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  mime_type VARCHAR(100) NULL,
  file_size_bytes BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_brand_assets_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_brand_assets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_brand_assets_business (business_profile_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. ai_usage
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_usage (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NULL,
  usage_type ENUM('content', 'poster', 'hashtag', 'assistant') NOT NULL,
  credits_used INT UNSIGNED NOT NULL DEFAULT 1,
  billing_period VARCHAR(7) NOT NULL COMMENT 'YYYY-MM',
  model_used VARCHAR(100) NULL,
  tokens_used INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ai_usage_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ai_usage_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE SET NULL,
  INDEX idx_ai_usage_user_period (user_id, billing_period, usage_type)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. generated_contents
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS generated_contents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NOT NULL,
  platform ENUM('instagram', 'facebook', 'linkedin', 'youtube', 'x') NOT NULL,
  content_type VARCHAR(80) NOT NULL,
  topic VARCHAR(255) NOT NULL,
  product_details TEXT NULL,
  target_audience VARCHAR(255) NULL,
  language VARCHAR(60) NOT NULL DEFAULT 'English',
  tone VARCHAR(60) NOT NULL DEFAULT 'Professional',
  caption_length ENUM('short', 'medium', 'long') NOT NULL DEFAULT 'medium',
  headline VARCHAR(255) NULL,
  main_caption TEXT NOT NULL,
  call_to_action VARCHAR(255) NULL,
  hashtags_json JSON NULL,
  emojis_json JSON NULL,
  alternatives_json JSON NULL,
  is_draft BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_generated_contents_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_generated_contents_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
  INDEX idx_generated_contents_user (user_id),
  INDEX idx_generated_contents_platform (platform)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. generated_images
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS generated_images (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(80) NOT NULL,
  topic VARCHAR(255) NOT NULL,
  prompt_used TEXT NOT NULL,
  style VARCHAR(80) NULL,
  color_scheme VARCHAR(80) NULL,
  aspect_ratio VARCHAR(20) NOT NULL DEFAULT '1:1',
  include_text BOOLEAN NOT NULL DEFAULT TRUE,
  image_url VARCHAR(500) NOT NULL,
  overlay_config_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_generated_images_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_generated_images_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
  INDEX idx_generated_images_user (user_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. social_accounts
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS social_accounts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NOT NULL,
  platform ENUM('facebook', 'instagram', 'linkedin', 'youtube') NOT NULL,
  account_name VARCHAR(160) NOT NULL,
  account_handle VARCHAR(160) NULL,
  platform_account_id VARCHAR(191) NOT NULL,
  access_token_encrypted TEXT NOT NULL,
  refresh_token_encrypted TEXT NULL,
  token_expires_at DATETIME NULL,
  status ENUM('connected', 'expired', 'disconnected', 'error') NOT NULL DEFAULT 'connected',
  last_error TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_social_accounts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_social_accounts_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_social_account_platform_id (business_profile_id, platform, platform_account_id),
  INDEX idx_social_accounts_user (user_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 12. campaigns
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaigns (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  objective VARCHAR(120) NOT NULL,
  platforms_json JSON NOT NULL,
  description TEXT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('draft', 'active', 'paused', 'completed') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_campaigns_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_campaigns_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
  INDEX idx_campaigns_user (user_id),
  INDEX idx_campaigns_status (status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 13. scheduled_posts
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheduled_posts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NOT NULL,
  social_account_id BIGINT UNSIGNED NULL,
  generated_content_id BIGINT UNSIGNED NULL,
  generated_image_id BIGINT UNSIGNED NULL,
  platform ENUM('instagram', 'facebook', 'linkedin', 'youtube', 'x') NOT NULL,
  title VARCHAR(255) NULL,
  caption TEXT NOT NULL,
  hashtags TEXT NULL,
  media_url VARCHAR(500) NULL,
  scheduled_at DATETIME NULL,
  published_at DATETIME NULL,
  status ENUM('draft', 'scheduled', 'published', 'failed') NOT NULL DEFAULT 'draft',
  external_post_id VARCHAR(191) NULL,
  error_message TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_scheduled_posts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_scheduled_posts_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_scheduled_posts_social FOREIGN KEY (social_account_id) REFERENCES social_accounts(id) ON DELETE SET NULL,
  CONSTRAINT fk_scheduled_posts_content FOREIGN KEY (generated_content_id) REFERENCES generated_contents(id) ON DELETE SET NULL,
  CONSTRAINT fk_scheduled_posts_image FOREIGN KEY (generated_image_id) REFERENCES generated_images(id) ON DELETE SET NULL,
  INDEX idx_scheduled_posts_user_status (user_id, status),
  INDEX idx_scheduled_posts_due (status, scheduled_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 14. campaign_posts
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaign_posts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  campaign_id BIGINT UNSIGNED NOT NULL,
  scheduled_post_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_campaign_posts_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  CONSTRAINT fk_campaign_posts_post FOREIGN KEY (scheduled_post_id) REFERENCES scheduled_posts(id) ON DELETE CASCADE,
  UNIQUE KEY uq_campaign_post (campaign_id, scheduled_post_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 15. hashtag_history
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hashtag_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NULL,
  business_category VARCHAR(120) NULL,
  topic VARCHAR(255) NOT NULL,
  platform VARCHAR(40) NOT NULL,
  target_audience VARCHAR(255) NULL,
  location VARCHAR(120) NULL,
  popular_json JSON NOT NULL,
  niche_json JSON NOT NULL,
  local_json JSON NOT NULL,
  industry_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hashtag_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_hashtag_history_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE SET NULL,
  INDEX idx_hashtag_history_user (user_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 16. ai_conversations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_conversations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  business_profile_id BIGINT UNSIGNED NULL,
  title VARCHAR(200) NOT NULL DEFAULT 'Marketing Strategy Chat',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ai_conversations_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ai_conversations_business FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE SET NULL,
  INDEX idx_ai_conversations_user (user_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 17. ai_messages
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT UNSIGNED NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ai_messages_conversation FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE,
  INDEX idx_ai_messages_conversation (conversation_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 18. notifications
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info', 'success', 'warning', 'error') NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user_read (user_id, is_read)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 19. activity_logs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NULL,
  entity_id BIGINT UNSIGNED NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  metadata_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_activity_logs_user (user_id),
  INDEX idx_activity_logs_action (action)
) ENGINE=InnoDB;

-- ============================================================================
-- Seed Default Subscription Plans
-- ============================================================================
INSERT INTO subscription_plans
  (name, slug, description, price_monthly, price_yearly, currency, ai_content_limit, ai_poster_limit, business_profile_limit, features_json, is_active, sort_order)
VALUES
  (
    'Starter',
    'starter',
    'Essential AI social media tools for solo founders and local businesses.',
    499.00,
    4990.00,
    'INR',
    30,
    10,
    1,
    JSON_ARRAY(
      '30 AI content generations / month',
      '10 AI poster generations / month',
      '1 Business profile',
      'Interactive Content Calendar',
      'Hashtag Generator'
    ),
    TRUE,
    1
  ),
  (
    'Professional',
    'professional',
    'Complete AI marketing suite for growing brands and social media managers.',
    999.00,
    9990.00,
    'INR',
    100,
    30,
    3,
    JSON_ARRAY(
      '100 AI content generations / month',
      '30 AI poster generations / month',
      '3 Business profiles',
      'All AI Content & Poster tools',
      'AI Marketing Assistant',
      'Campaign Manager'
    ),
    TRUE,
    2
  ),
  (
    'Agency',
    'agency',
    'Multi-brand powerhouse for digital marketing agencies and freelancers.',
    2499.00,
    24990.00,
    'INR',
    300,
    100,
    10,
    JSON_ARRAY(
      '300 AI content generations / month',
      '100 AI poster generations / month',
      '10 Business profiles',
      'Multi-client workspace management',
      'Advanced Analytics & Reports',
      'Priority Support'
    ),
    TRUE,
    3
  )
ON DUPLICATE KEY UPDATE
  price_monthly = VALUES(price_monthly),
  price_yearly = VALUES(price_yearly),
  ai_content_limit = VALUES(ai_content_limit),
  ai_poster_limit = VALUES(ai_poster_limit),
  business_profile_limit = VALUES(business_profile_limit),
  features_json = VALUES(features_json);
