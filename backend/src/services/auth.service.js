const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');

const buildTokens = (user) => {
  const payload = { sub: user.id, role: user.role, tenantId: user.tenantId };
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

const sanitizeUser = (user) => {
  const { password, refreshToken, ...safe } = user;
  return safe;
};

const register = async ({ name, email, password, tenantName }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email already registered');
  }

  const hashedPassword = await hashPassword(password);

  const result = await prisma.$transaction(async (tx) => {
    let tenant = null;

    if (tenantName) {
      tenant = await tx.tenant.create({ data: { name: tenantName } });
    }

    const user = await tx.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'ADMIN',
        tenantId: tenant ? tenant.id : null,
      },
    });

    return user;
  });

  const tokens = buildTokens(result);

  await prisma.user.update({
    where: { id: result.id },
    data: { refreshToken: tokens.refreshToken },
  });

  return { user: sanitizeUser(result), ...tokens };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const tokens = buildTokens(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: tokens.refreshToken },
  });

  return { user: sanitizeUser(user), ...tokens };
};

const refresh = async (refreshToken) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.sub } });

  if (!user || user.refreshToken !== refreshToken) {
    throw new ApiError(401, 'Refresh token mismatch');
  }

  const tokens = buildTokens(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: tokens.refreshToken },
  });

  return tokens;
};

const logout = async (userId) => {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });
};

module.exports = { register, login, refresh, logout, sanitizeUser };
