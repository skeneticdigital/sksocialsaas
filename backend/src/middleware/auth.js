const { verifyAccessToken } = require('../utils/tokens');
const UserModel = require('../models/userModel');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyAccessToken(token);
    const user = await UserModel.findById(payload.sub);

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive or no longer exists.',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this resource.',
      });
    }
    return next();
  };
}

async function requireActiveSubscription(req, res, next) {
  try {
    if (req.user.role === 'super_admin') {
      return next();
    }

    const activeSub = await UserModel.getActiveSubscription(req.user.id);
    if (!activeSub) {
      return res.status(403).json({
        success: false,
        code: 'SUBSCRIPTION_REQUIRED',
        message: 'An active subscription is required to use this feature.',
      });
    }

    req.subscription = activeSub;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  authenticate,
  authorizeRoles,
  requireActiveSubscription,
};
