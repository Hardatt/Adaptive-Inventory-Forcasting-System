const authService = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const { user, token } = await authService.register({ name, email, password, role });
    res.status(201).json({ success: true, message: 'Registration successful.', data: { user, token } });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });
    res.json({ success: true, message: 'Login successful.', data: { user, token } });
  } catch (err) {
    next(err);
  }
};

const logout = (_req, res) => {
  // JWT is stateless — client deletes the token
  res.json({ success: true, message: 'Logged out successfully.' });
};

const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await authService.listUsers();
    res.json({ success: true, data: { users } });
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const user = await authService.updateUserRole(id, role);
    res.json({ success: true, message: 'User role updated.', data: { user } });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getProfile, listUsers, updateUserRole };
