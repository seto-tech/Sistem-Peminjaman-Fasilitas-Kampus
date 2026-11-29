const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const { loginRules } = require('../validators/auth.validator');
const validate = require('../middlewares/validate.middleware');

router.post('/login', loginRules, validate, controller.login);

module.exports = router;
