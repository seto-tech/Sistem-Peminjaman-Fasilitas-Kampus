
const router = require('express').Router();

const controller = require('../controllers/facility.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const upload = require('../middlewares/upload.middleware');

const {
  idParam,
  imageIdParam,
  createFacilityRules,
  updateFacilityRules
} = require('../validators/facility.validator');

// ==========================================
// GET FASILITAS
// ==========================================

// GET semua fasilitas
router.get('/', controller.getAll);

// GET detail fasilitas berdasarkan ID
router.get('/:id', idParam, validate, controller.getOne);


// ==========================================
// CRUD FASILITAS
// ==========================================

// POST tambah fasilitas
router.post(
  '/',
  authenticateToken,
  createFacilityRules,
  validate,
  controller.create
);

// PATCH update fasilitas
router.patch(
  '/:id',
  authenticateToken,
  idParam,
  updateFacilityRules,
  validate,
  controller.update
);

// DELETE fasilitas
router.delete(
  '/:id',
  authenticateToken,
  idParam,
  validate,
  controller.remove
);


// ==========================================
// PENGELOLAAN FOTO FASILITAS
// ==========================================

// POST upload foto fasilitas
router.post(
  '/:id/images',
  authenticateToken,
  idParam,
  validate,
  upload.single('image'),
  controller.uploadImage
);

// PATCH ganti foto fasilitas
router.patch(
  '/:id/images/:imageId',
  authenticateToken,
  idParam,
  imageIdParam,
  validate,
  upload.single('image'),
  controller.replaceImage
);

// DELETE hapus foto fasilitas
router.delete(
  '/:id/images/:imageId',
  authenticateToken,
  idParam,
  imageIdParam,
  validate,
  controller.deleteImage
);

module.exports = router;
