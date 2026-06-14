const userService = require('../services/user.service');
const ApiError = require('../utils/ApiError');

const VALID_ROLES = ['ADMIN', 'MANAGER', 'USER'];

const getMe = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await userService.listUsers(req.user.tenantId);
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!VALID_ROLES.includes(role)) {
      throw new ApiError(422, `Role must be one of: ${VALID_ROLES.join(', ')}`);
    }

    const user = await userService.updateUserRole(req.params.id, role);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const setUserActiveStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await userService.setUserActiveStatus(req.params.id, Boolean(isActive));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, listUsers, updateUserRole, setUserActiveStatus };
