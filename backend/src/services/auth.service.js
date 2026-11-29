const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const adminModel = require('../models/admin.model');
const HttpError = require('../utils/http-error');

async function login(email, password) {
  const admin = await adminModel.findByEmail(email);
  if (!admin) throw new HttpError(401, 'Email atau password salah.');

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) throw new HttpError(401, 'Email atau password salah.');

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new HttpError(500, 'JWT_SECRET belum dikonfigurasi dengan benar.');
  }

  const token = jwt.sign(
    { admin_id: admin.admin_id, email: admin.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  return {
    token,
    admin: { admin_id: admin.admin_id, name: admin.name, email: admin.email }
  };
}

module.exports = { login };
