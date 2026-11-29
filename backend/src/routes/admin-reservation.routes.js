const router = require('express').Router();
const controller = require('../controllers/reservation.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { updateStatusRules } = require('../validators/reservation.validator');

router.use(authenticateToken);
router.get('/', controller.adminList);
router.patch('/:id/status', updateStatusRules, validate, controller.updateStatus);

module.exports = router;
