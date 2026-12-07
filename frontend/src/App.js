import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import UserDashboard from './components/UserDashboard';
import LoginBlue from './components/LoginBlue';
import AdminDashboardBlue from './components/AdminDashboardBlue';
import ReservationBlue from './components/ReservationBlue';
import { api } from './utils/api';

function ProtectedAdminRoute({ children }) {
  if (!api.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* 1. Halaman Utama Mahasiswa (Tanpa Login) */}
        <Route path="/" element={<UserDashboard />} />

        {/* 2. Form Reservasi Alternatif */}
        <Route path="/reservasi" element={<ReservationBlue />} />

        {/* 3. Halaman Login Admin */}
        <Route path="/login" element={<LoginBlue />} />

        {/* 4. Halaman Dashboard Admin (Dilindungi JWT Auth) */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardBlue />
            </ProtectedAdminRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
