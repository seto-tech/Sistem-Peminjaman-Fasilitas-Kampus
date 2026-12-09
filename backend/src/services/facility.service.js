const facilityModel = require('../models/facility.model');
const HttpError = require('../utils/http-error');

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

// Konversi buffer gambar menjadi Base64 Data URL agar tersimpan permanen di database
function toDataUrl(file) {
  const base64 = file.buffer.toString('base64');
  function toDataUrl(file) {
  const base64 = file.buffer.toString('base64');
  return 'data:' + file.mimetype + ';base64,' + base64;
}

// Menambahkan foto fasilitas
async function addFacilityImage(facilityId, file, isPrimary = false) {
  const facility = await facilityModel.findById(facilityId);

  if (!facility) {
    throw new HttpError(404, 'Fasilitas tidak ditemukan.');
  }

  const imageUrl = toDataUrl(file);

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

  const newImageUrl = toDataUrl(file);

  return facilityModel.replaceImage(
    facilityId,
    imageId,
    newImageUrl
  );
}

// Menghapus foto fasilitas
async function deleteFacilityImage(facilityId, imageId) {
  const oldImage = await facilityModel.findImage(facilityId, imageId);

  if (!oldImage) {
    throw new HttpError(404, 'Foto fasilitas tidak ditemukan.');
  }

  return facilityModel.deleteImage(facilityId, imageId);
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