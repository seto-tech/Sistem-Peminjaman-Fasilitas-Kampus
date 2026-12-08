const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const { loginRules } = require('../validators/auth.validator');
const validate = require('../middlewares/validate.middleware');
const { authenticateToken } = require('../middlewares/auth.middleware');

router.post('/login', loginRules, validate, controller.login);
router.get('/me', authenticateToken, controller.me);

module.exports = router;