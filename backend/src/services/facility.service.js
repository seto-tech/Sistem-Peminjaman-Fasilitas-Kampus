
const fs = require('fs');
const path = require('path');

const facilityModel = require('../models/facility.model');
const HttpError = require('../utils/http-error');

const uploadDir = path.join(__dirname, '../../uploads/facilities');

async function getFacilities(filters) {
  return facilityModel.findAll(filters);
}

async function getFacility(id) {
  const facility = await facilityModel.findById(id);
  if (!facility) throw new HttpError(404, 'Fasilitas tidak ditemukan.');
  return facility;
}

async function createFacility(data) {
  return facilityModel.create(data);
}

async function updateFacility(id, data) {
  const facility = await facilityModel.update(id, data);
  if (!facility) throw new HttpError(404, 'Fasilitas tidak ditemukan.');
  return facility;
}

async function deleteFacility(id) {
  try {
    const deleted = await facilityModel.remove(id);
    if (!deleted) throw new HttpError(404, 'Fasilitas tidak ditemukan.');
  } catch (error) {
    if (error.code === '23503') {
      throw new HttpError(409, 'Fasilitas tidak dapat dihapus karena sudah digunakan dalam data peminjaman.');
    }
    throw error;
  }
}

// Membuat URL foto
function getImageUrl(filename) {
  return `/uploads/facilities/${filename}`;
}

// Menambahkan foto fasilitas
async function addFacilityImage(facilityId, file, isPrimary = false) {
  const facility = await facilityModel.findById(facilityId);

  if (!facility) {
    throw new HttpError(404, 'Fasilitas tidak ditemukan.');
  }

  const imageUrl = getImageUrl(file.filename);

  return facilityModel.addImage(
    facilityId,
    imageUrl,
    isPrimary
  );
}

// Mengganti foto fasilitas
async function replaceFacilityImage(facilityId, imageId, file) {
  const oldImage = await facilityModel.findImage(facilityId, imageId);

  if (!oldImage) {
    throw new HttpError(404, 'Foto fasilitas tidak ditemukan.');
  }

  const newImageUrl = getImageUrl(file.filename);

  const updated = await facilityModel.replaceImage(
    facilityId,
    imageId,
    newImageUrl
  );

  // Hapus file lama jika tidak digunakan fasilitas lain
  if (oldImage.image_url !== newImageUrl) {
    const remaining = await facilityModel.countImageUrl(oldImage.image_url);

    if (remaining === 0) {
      const oldFilename = path.basename(oldImage.image_url);
      const oldPath = path.join(uploadDir, oldFilename);

      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
  }

  return updated;
}

// Menghapus foto fasilitas
async function deleteFacilityImage(facilityId, imageId) {
  const oldImage = await facilityModel.findImage(facilityId, imageId);

  if (!oldImage) {
    throw new HttpError(404, 'Foto fasilitas tidak ditemukan.');
  }

  const deleted = await facilityModel.deleteImage(facilityId, imageId);

  // Hapus file fisik jika tidak lagi digunakan
  const remaining = await facilityModel.countImageUrl(oldImage.image_url);

  if (remaining === 0) {
    const oldFilename = path.basename(oldImage.image_url);
    const oldPath = path.join(uploadDir, oldFilename);

    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  return deleted;
}

module.exports = {
  getFacilities,
  getFacility,
  createFacility,
  updateFacility,
  deleteFacility,
  addFacilityImage,
  replaceFacilityImage,
  deleteFacilityImage
};
