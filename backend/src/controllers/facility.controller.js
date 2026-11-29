
const asyncHandler = require('../utils/async-handler');
const service = require('../services/facility.service');

const getAll = asyncHandler(async (req, res) => {
  const data = await service.getFacilities({
    search: req.query.search,
    type: req.query.type,
    status: req.query.status
  });
  res.json({ success: true, data });
});

const getOne = asyncHandler(async (req, res) => {
  const data = await service.getFacility(req.params.id);
  res.json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const data = await service.createFacility(req.body);
  res.status(201).json({
    success: true,
    message: 'Fasilitas berhasil ditambahkan.',
    data
  });
});

const update = asyncHandler(async (req, res) => {
  const data = await service.updateFacility(req.params.id, req.body);
  res.json({
    success: true,
    message: 'Fasilitas berhasil diperbarui.',
    data
  });
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteFacility(req.params.id);
  res.json({
    success: true,
    message: 'Fasilitas berhasil dihapus.'
  });
});

// ==========================================
// 6. UPLOAD FOTO FASILITAS
// ==========================================
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    const HttpError = require('../utils/http-error');
    throw new HttpError(400, 'Silakan pilih file gambar terlebih dahulu.');
  }

  const isPrimary = req.body.is_primary === 'true';

  const data = await service.addFacilityImage(
    req.params.id,
    req.file,
    isPrimary
  );

  res.status(201).json({
    success: true,
    message: 'Foto fasilitas berhasil ditambahkan.',
    data
  });
});

// ==========================================
// 7. MENGGANTI FOTO FASILITAS
// ==========================================
const replaceImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    const HttpError = require('../utils/http-error');
    throw new HttpError(400, 'Silakan pilih foto pengganti.');
  }

  const data = await service.replaceFacilityImage(
    req.params.id,
    req.params.imageId,
    req.file
  );

  res.json({
    success: true,
    message: 'Foto fasilitas berhasil diganti.',
    data
  });
});

// ==========================================
// 8. MENGHAPUS FOTO FASILITAS
// ==========================================
const deleteImage = asyncHandler(async (req, res) => {
  await service.deleteFacilityImage(
    req.params.id,
    req.params.imageId
  );

  res.json({
    success: true,
    message: 'Foto fasilitas berhasil dihapus.'
  });
});

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
  uploadImage,
  replaceImage,
  deleteImage
};
