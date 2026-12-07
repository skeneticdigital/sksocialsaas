const BusinessModel = require('../models/businessModel');
const UserModel = require('../models/userModel');

async function listBusinesses(req, res, next) {
  try {
    const businesses = await BusinessModel.findAllByUser(req.user.id);
    const subscription = await UserModel.getActiveSubscription(req.user.id);
    const limit = subscription?.business_profile_limit || 1;

    return res.json({
      success: true,
      data: {
        businesses,
        limit,
        count: businesses.length,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createBusiness(req, res, next) {
  try {
    const subscription = await UserModel.getActiveSubscription(req.user.id);
    const limit = req.user.role === 'super_admin' ? 100 : subscription?.business_profile_limit || 1;
    const currentCount = await BusinessModel.countByUser(req.user.id);

    if (currentCount >= limit) {
      return res.status(403).json({
        success: false,
        code: 'PROFILE_LIMIT_REACHED',
        message: `Your current plan allows up to ${limit} business profile(s). Upgrade your plan to add more brands.`,
      });
    }

    const business = await BusinessModel.create(req.user.id, req.body);
    return res.status(201).json({
      success: true,
      message: 'Business profile created successfully.',
      data: { business },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateBusiness(req, res, next) {
  try {
    const id = Number(req.params.id);
    const updated = await BusinessModel.update(id, req.user.id, req.body);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Business profile not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Business profile updated successfully.',
      data: { business: updated },
    });
  } catch (err) {
    return next(err);
  }
}

async function setDefaultBusiness(req, res, next) {
  try {
    const id = Number(req.params.id);
    const updated = await BusinessModel.setDefault(id, req.user.id);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Business profile not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Default business profile updated.',
      data: { business: updated },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteBusiness(req, res, next) {
  try {
    const id = Number(req.params.id);
    const deleted = await BusinessModel.remove(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Business profile not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Business profile deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listBusinesses,
  createBusiness,
  updateBusiness,
  setDefaultBusiness,
  deleteBusiness,
};
