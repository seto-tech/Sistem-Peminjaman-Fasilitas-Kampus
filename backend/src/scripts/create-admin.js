
require('dotenv').config();

const bcrypt = require('bcrypt');
const pool = require('../config/db');

async function createFirstAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, dan ADMIN_PASSWORD wajib diisi di .env');
  }

  if (password.length < 8) {
    throw new Error('Password admin minimal 8 karakter.');
  }

  const existing = await pool.query(
    'SELECT COUNT(*) FROM admins'
  );

  if (Number(existing.rows[0].count) > 0) {
    throw new Error('Akun admin sudah tersedia. Pembuatan admin pertama dibatalkan.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const result = await pool.query(
    `INSERT INTO admins (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING admin_id, name, email`,
    [name, email, passwordHash]
  );

  console.log('Admin pertama berhasil dibuat:', result.rows[0]);
}

createFirstAdmin()
  .catch((error) => {
    console.error('Gagal membuat admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
