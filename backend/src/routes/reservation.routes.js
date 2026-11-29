const router = require('express').Router();
const controller = require('../controllers/reservation.controller');
const validate = require('../middlewares/validate.middleware');
const { createReservationRules } = require('../validators/reservation.validator');

router.post('/', createReservationRules, validate, controller.create);
router.get('/by-nim/:nim', controller.byNim);

module.exports = router;
