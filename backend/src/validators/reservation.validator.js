const { body, param } = require('express-validator');

const createReservationRules = [
  body('borrower_nim').trim().notEmpty().withMessage('NIM wajib diisi.'),
  body('borrower_name').trim().notEmpty().withMessage('Nama peminjam wajib diisi.'),
  body('borrower_phone').trim().notEmpty().withMessage('Nomor telepon wajib diisi.'),
  body('purpose').trim().notEmpty().withMessage('Keperluan peminjaman wajib diisi.'),
  body('start_time').isISO8601().withMessage('Waktu mulai harus berupa tanggal/waktu ISO 8601.'),
  body('end_time').isISO8601().withMessage('Waktu selesai harus berupa tanggal/waktu ISO 8601.'),
  body('items').isArray({ min: 1 }).withMessage('Minimal satu fasilitas harus dipilih.'),
  body('items.*.facility_id').isInt({ min: 1 }).withMessage('facility_id harus berupa angka positif.'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Jumlah setiap fasilitas minimal 1.')
];

const reservationIdRules = [
  param('id').isInt({ min: 1 }).withMessage('ID peminjaman harus berupa angka positif.')
];

const updateStatusRules = [
  ...reservationIdRules,
  body('status').isIn(['approved', 'rejected']).withMessage('Status hanya boleh approved atau rejected.'),
  body('admin_notes').optional().isString()
];

module.exports = { createReservationRules, reservationIdRules, updateStatusRules };
