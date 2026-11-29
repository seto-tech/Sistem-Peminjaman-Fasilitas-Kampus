
function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
  });
}

function errorHandler(err, req, res, next) {
  console.error(err);

  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Terjadi kesalahan pada server.';

  // Menangani error dari Multer
  if (err.name === 'MulterError') {
    status = 400;

    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Ukuran file terlalu besar. Maksimal 2 MB.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Field upload file tidak sesuai.';
    } else {
      message = 'Terjadi kesalahan saat mengunggah gambar.';
    }
  }

  // Menangani format file yang tidak didukung
  if (message === 'Format gambar harus JPG, PNG, atau WEBP.') {
    status = 400;
  }

  // Menangani JSON yang tidak valid
  if (err instanceof SyntaxError && err.status === 400) {
    status = 400;
    message = 'Format JSON tidak valid.';
  }

  // Jangan tampilkan detail error internal kepada pengguna
  if (status >= 500) {
    message = 'Terjadi kesalahan pada server.';
  }

  res.status(status).json({
    success: false,
    message
  });
}

module.exports = { notFound, errorHandler };
