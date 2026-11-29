
const pool = require('../config/db');

async function findByEmail(email) {
  const result = await pool.query(
    'SELECT admin_id, name, email, password_hash FROM admins WHERE email = $1',
    [email]
  );
  return result.rows[0] || null;
}

async function createAdmin(name, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO admins (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING admin_id, name, email, created_at`,
    [name, email, passwordHash]
  );

  return result.rows[0];
}

module.exports = { findByEmail, createAdmin };
