const { body } = require('express-validator');

const loginRules = [
  body('email').isEmail().withMessage('Email harus valid.').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password wajib diisi.')
];

module.exports = { loginRules };
