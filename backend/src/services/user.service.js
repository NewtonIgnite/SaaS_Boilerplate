const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  tenantId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: USER_SELECT,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

const listUsers = async (tenantId) => {
  return prisma.user.findMany({
    where: tenantId ? { tenantId } : undefined,
    select: USER_SELECT,
    orderBy: { createdAt: 'desc' },
  });
};

const updateUserRole = async (userId, role) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: USER_SELECT,
  });
};

const setUserActiveStatus = async (userId, isActive) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: USER_SELECT,
  });
};

module.exports = { getProfile, listUsers, updateUserRole, setUserActiveStatus };
