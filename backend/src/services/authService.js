const { User } = require('../models');
const { signToken } = require('../config/jwt');
const { createError } = require('../middleware/error');

const register = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw createError(409, 'Email already registered.');
  }

  const user = await User.create({ name, email, password, role: role || 'USER' });
  const token = signToken({ id: user.id, role: user.role });

  return { user, token };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw createError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw createError(401, 'Invalid email or password.');
  }

  const token = signToken({ id: user.id, role: user.role });
  return { user, token };
};

const getProfile = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) throw createError(404, 'User not found.');
  return user;
};

const listUsers = async () => {
  return User.findAll({ order: [['created_at', 'DESC']] });
};

const updateUserRole = async (userId, role) => {
  const user = await User.findByPk(userId);
  if (!user) throw createError(404, 'User not found.');
  user.role = role;
  await user.save();
  return user;
};

module.exports = { register, login, getProfile, listUsers, updateUserRole };
