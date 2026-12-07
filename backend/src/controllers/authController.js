const bcrypt = require('bcryptjs');
const env = require('../config/env');
const UserModel = require('../models/userModel');
const { signAccessToken, generateSecureToken, hashToken } = require('../utils/tokens');
const { sendEmail } = require('../utils/email');

const SALT_ROUNDS = 12;

async function register(req, res, next) {
  try {
    const { fullName, email, password, phone, role } = req.body;
    const normalizedRole = role === 'agency' ? 'agency' : 'customer';

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const rawVerificationToken = generateSecureToken(32);
    const verificationTokenHash = hashToken(rawVerificationToken);
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await UserModel.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      phone: phone ? phone.trim() : null,
      role: normalizedRole,
      verificationTokenHash,
      verificationExpires,
    });

    const subscription = await UserModel.assignDefaultTrialSubscription(user.id);
    const token = signAccessToken(user);

    const verifyUrl = `${env.frontendUrl}/verify-email?token=${rawVerificationToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify your Skenetic Social AI account',
      text: `Welcome to Skenetic Social AI by Skenetic Digital! Verify your email: ${verifyUrl}`,
      html: `<p>Welcome to <strong>Skenetic Social AI</strong> by Skenetic Digital!</p><p>Please verify your email address by clicking <a href="${verifyUrl}">this link</a>.</p>`,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Please check your email to verify your account.',
      data: {
        token,
        user,
        subscription,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const userRecord = await UserModel.findByEmail(email.trim().toLowerCase());

    if (!userRecord) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (userRecord.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your account is suspended. Please contact Skenetic Digital support.',
      });
    }

    const passwordMatches = await bcrypt.compare(password, userRecord.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    await UserModel.markLastLogin(userRecord.id);
    const user = await UserModel.findById(userRecord.id);
    const subscription = await UserModel.getActiveSubscription(user.id);
    const token = signAccessToken(user);

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        token,
        user,
        subscription,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const userRecord = await UserModel.findByEmail(email.trim().toLowerCase());

    if (userRecord && userRecord.status === 'active') {
      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await UserModel.setResetPasswordToken(userRecord.id, tokenHash, expiresAt);

      const resetUrl = `${env.frontendUrl}/reset-password?token=${rawToken}`;
      await sendEmail({
        to: userRecord.email,
        subject: 'Reset your Skenetic Social AI password',
        text: `Reset your password within 1 hour: ${resetUrl}`,
        html: `<p>We received a request to reset your <strong>Skenetic Social AI</strong> password.</p><p><a href="${resetUrl}">Click here to reset your password</a> (valid for 1 hour).</p>`,
      });
    }

    return res.json({
      success: true,
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const tokenHash = hashToken(token);
    const newPasswordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const updatedUser = await UserModel.resetPasswordByTokenHash(tokenHash, newPasswordHash);
    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    return res.json({
      success: true,
      message: 'Password has been reset successfully. You can now sign in.',
    });
  } catch (err) {
    return next(err);
  }
}

async function verifyEmail(req, res, next) {
  try {
    const token = req.body.token || req.query.token;
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Verification token is required.',
      });
    }

    const tokenHash = hashToken(token);
    const verifiedUser = await UserModel.verifyEmailByTokenHash(tokenHash);
    if (!verifiedUser) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification link.',
      });
    }

    return res.json({
      success: true,
      message: 'Email verified successfully.',
      data: { user: verifiedUser },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const subscription = await UserModel.getActiveSubscription(req.user.id);
    return res.json({
      success: true,
      data: {
        user: req.user,
        subscription,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const { fullName, phone, avatarUrl } = req.body;
    const updatedUser = await UserModel.updateProfile(req.user.id, {
      fullName: fullName ? fullName.trim() : undefined,
      phone: phone !== undefined ? phone.trim() : undefined,
      avatarUrl: avatarUrl !== undefined ? avatarUrl.trim() : undefined,
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: updatedUser },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  getMe,
  updateMe,
};
