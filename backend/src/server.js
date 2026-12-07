require('dotenv').config();

const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 3000;

if (process.env.VERCEL !== '1') {
  async function startServer() {
    try {
      await pool.query('SELECT 1');
      console.log('Koneksi PostgreSQL berhasil.');

      app.listen(PORT, () => {
        console.log('Backend berjalan di http://localhost:${PORT}');
      });
    } catch (error) {
      console.error('Gagal memulai server:', error.message);
      process.exit(1);
    }
  }

  startServer();
}

module.exports = app;