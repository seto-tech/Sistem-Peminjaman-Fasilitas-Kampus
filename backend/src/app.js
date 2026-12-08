const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth.routes');
const facilityRoutes = require('./routes/facility.routes');
const reservationRoutes = require('./routes/reservation.routes');
const adminReservationRoutes = require('./routes/admin-reservation.routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
const path = require('path');

app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'))
);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'REST API Sistem Peminjaman Fasilitas Kampus aktif',
    version: '1.0.0'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/admin/reservations', adminReservationRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
