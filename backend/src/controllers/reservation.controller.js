const asyncHandler = require('../utils/async-handler');
const service = require('../services/reservation.service');

const create = asyncHandler(async (req, res) => {
  const data = await service.createReservation(req.body);
  res.status(201).json({ success: true, message: 'Pengajuan peminjaman berhasil dibuat.', data });
});

const byNim = asyncHandler(async (req, res) => {
  const data = await service.findByNim(req.params.nim);
  res.json({ success: true, data });
});

const adminList = asyncHandler(async (req, res) => {
  const data = await service.findAll();
  res.json({ success: true, data });
});

const updateStatus = asyncHandler(async (req, res) => {
  const data = await service.updateStatus(
    req.params.id,
    req.body.status,
    req.admin.admin_id,
    req.body.admin_notes
  );
  res.json({ success: true, message: 'Status peminjaman berhasil diperbarui.', data });
});

module.exports = { create, byNim, adminList, updateStatus };
