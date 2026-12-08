const asyncHandler = require('../utils/async-handler');
const authService = require('../services/auth.service');

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  res.json({ success: true, message: 'Login berhasil.', data: result });
});

const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.admin || req.user || null
  });
});

module.exports = { login, me };