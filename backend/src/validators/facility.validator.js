
const { body, param } = require('express-validator');

// Validasi ID fasilitas
const idParam = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID fasilitas harus berupa angka positif.')
];

// Validasi ID gambar
const imageIdParam = [
  param('imageId')
    .isInt({ min: 1 })
    .withMessage('ID foto harus berupa angka positif.')
];

// Validasi tambah fasilitas
const createFacilityRules = [
  body('facility_name')
    .trim()
    .notEmpty()
    .withMessage('Nama fasilitas wajib diisi.'),

  body('facility_type')
    .isIn(['room', 'item', 'equipment'])
    .withMessage('facility_type harus room, item, atau equipment.'),

  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Jumlah minimal 1.'),

  body('capacity')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Kapasitas harus bilangan positif.'),

  body('condition_status')
    .optional()
    .isIn(['good', 'damaged', 'maintenance'])
    .withMessage('Kondisi fasilitas tidak valid.'),

  body('availability_status')
    .optional()
    .isIn(['available', 'unavailable'])
    .withMessage('Status ketersediaan tidak valid.')
];

// Validasi update fasilitas
const updateFacilityRules = [
  body().custom((value) => {
    const allowedFields = [
      'facility_name',
      'facility_type',
      'category',
      'location',
      'quantity',
      'capacity',
      'condition_status',
      'availability_status',
      'description'
    ];

    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Data update harus berupa object.');
    }

    const submittedFields = Object.keys(value);

    if (submittedFields.length === 0) {
      throw new Error('Minimal satu data harus diisi untuk diperbarui.');
    }

    const invalidFields = submittedFields.filter(
      field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      throw new Error(
        `Field tidak diizinkan: ${invalidFields.join(', ')}.`
      );
    }

    return true;
  }),

  body('facility_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Nama fasilitas tidak boleh kosong.'),

  body('facility_type')
    .optional()
    .isIn(['room', 'item', 'equipment'])
    .withMessage('Jenis fasilitas tidak valid.'),

  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Jumlah minimal 1.'),

  body('capacity')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Kapasitas harus bilangan positif.'),

  body('condition_status')
    .optional()
    .isIn(['good', 'damaged', 'maintenance'])
    .withMessage('Kondisi fasilitas tidak valid.'),

  body('availability_status')
    .optional()
    .isIn(['available', 'unavailable'])
    .withMessage('Status ketersediaan tidak valid.'),

  body('category')
    .optional({ nullable: true })
    .isString()
    .withMessage('Kategori harus berupa teks.'),

  body('location')
    .optional({ nullable: true })
    .isString()
    .withMessage('Lokasi harus berupa teks.'),

  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Deskripsi harus berupa teks.')
];

module.exports = {
  idParam,
  imageIdParam,
  createFacilityRules,
  updateFacilityRules
};
