const multer = require('multer');

// Gunakan memoryStorage agar file dibaca ke buffer memori (kompatibel dengan Vercel Serverless)
const storage = multer.memoryStorage();

// Validasi jenis file gambar
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format gambar harus JPG, PNG, atau WEBP.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024 // Maksimal 2 MB
  }
});

module.exports = upload;