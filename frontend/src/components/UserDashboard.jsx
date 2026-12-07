import React, { useState, useEffect, useCallback } from 'react';
import { api, getFacilityImage, formatDateTime } from '../utils/api';

const UserDashboard = () => {
  // Navigation State: 'home' | 'fasilitas' | 'detail' | 'verify-nim' | 'histori' | 'booking'
  const [activeTab, setActiveTab] = useState('home');

  // NIM & Notification States
  const [inputNim, setInputNim] = useState('');
  const [verifiedNim, setVerifiedNim] = useState(() => {
    try {
      return sessionStorage.getItem('student_nim') || '';
    } catch (e) {
      return '';
    }
  });
  const [notification, setNotification] = useState(null); // { type: 'success' | 'error', text: string }

  // Facilities State (loaded from PostgreSQL via Backend API)
  const [facilities, setFacilities] = useState([]);
  const [loadingFacilities, setLoadingFacilities] = useState(true);
  const [facilitiesError, setFacilitiesError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Detail & Facility Schedule State
  const [selectedFacilityDetail, setSelectedFacilityDetail] = useState(null);
  const [facilitySchedules, setFacilitySchedules] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // Student Reservations History (from Backend API)
  const [reservations, setReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    facility_id: '',
    quantity: 1,
    borrower_name: '',
    borrower_nim: '',
    borrower_phone: '',
    purpose: '',
    start_time: '',
    end_time: '',
  });

  const showNotice = (text, type = 'success') => {
    setNotification({ text, type });
  };

  // Load Facilities from Backend
  const fetchFacilities = useCallback(async () => {
    setLoadingFacilities(true);
    setFacilitiesError('');
    const res = await api.getFacilities();
    if (res.success && Array.isArray(res.data)) {
      setFacilities(res.data);
    } else {
      setFacilitiesError(
        res.message || 'Gagal memuat daftar fasilitas dari server.'
      );
    }
    setLoadingFacilities(false);
  }, []);

  // Load Student History by NIM from Backend
  const fetchReservationsByNim = useCallback(async (nim) => {
    if (!nim) {
      setReservations([]);
      return;
    }
    setLoadingReservations(true);
    const res = await api.getReservationsByNim(nim);
    if (res.success && Array.isArray(res.data)) {
      setReservations(res.data);
    } else {
      setReservations([]);
      showNotice(res.message || 'Gagal memuat riwayat peminjaman.', 'error');
    }
    setLoadingReservations(false);
  }, []);

  // Load Active Schedule for Selected Facility
  const fetchFacilitySchedule = useCallback(async (facilityId) => {
    if (!facilityId) return;
    setLoadingSchedule(true);
    const res = await api.getFacilityReservations(facilityId);
    if (res.success && Array.isArray(res.data)) {
      setFacilitySchedules(res.data);
    } else {
      setFacilitySchedules([]);
    }
    setLoadingSchedule(false);
  }, []);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

  useEffect(() => {
    if (activeTab === 'histori' && verifiedNim) {
      fetchReservationsByNim(verifiedNim);
    }
  }, [activeTab, verifiedNim, fetchReservationsByNim]);

  useEffect(() => {
    if (activeTab === 'detail' && selectedFacilityDetail?.facility_id) {
      fetchFacilitySchedule(selectedFacilityDetail.facility_id);
    }
  }, [activeTab, selectedFacilityDetail, fetchFacilitySchedule]);

  // Filtered Facilities & Pagination
  const filteredFacilities = facilities.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.facility_name || '').toLowerCase().includes(q) ||
      (item.location || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q);
    const matchesType = !typeFilter || item.facility_type === typeFilter;
    return matchesSearch && matchesType;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredFacilities.length / itemsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);
  const indexOfLastItem = safePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentFacilities = filteredFacilities.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const availableFacilities = facilities.filter(
    (f) => f.availability_status === 'available' && f.condition_status === 'good'
  );

  const selectedBookingFacility = facilities.find(
    (f) => String(f.facility_id) === String(bookingForm.facility_id)
  );

  const openBookingForFacility = (facility = null) => {
    const defaultFac = facility || availableFacilities[0] || facilities[0];
    setBookingForm((prev) => ({
      ...prev,
      facility_id: defaultFac ? String(defaultFac.facility_id) : '',
      quantity: 1,
      borrower_nim: prev.borrower_nim || verifiedNim || '',
    }));
    setActiveTab('booking');
  };

  // Submit Booking Form to Backend API
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setNotification(null);

    if (
      !bookingForm.facility_id ||
      !bookingForm.borrower_name.trim() ||
      !bookingForm.borrower_nim.trim() ||
      !bookingForm.borrower_phone.trim() ||
      !bookingForm.purpose.trim() ||
      !bookingForm.start_time ||
      !bookingForm.end_time
    ) {
      showNotice('Mohon lengkapi seluruh data formulir peminjaman!', 'error');
      return;
    }

    const startDate = new Date(bookingForm.start_time);
    const endDate = new Date(bookingForm.end_time);
    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      showNotice(
        'Waktu selesai harus lebih besar daripada waktu mulai.',
        'error'
      );
      return;
    }

    const qty = Math.max(1, Number(bookingForm.quantity) || 1);
    if (
      selectedBookingFacility &&
      qty > Number(selectedBookingFacility.quantity)
    ) {
      showNotice(
        `Jumlah pinjam melebihi stok tersedia (${selectedBookingFacility.quantity}).`,
        'error'
      );
      return;
    }

    setSubmittingBooking(true);
    try {
      const payload = {
        borrower_nim: bookingForm.borrower_nim.trim(),
        borrower_name: bookingForm.borrower_name.trim(),
        borrower_phone: bookingForm.borrower_phone.trim(),
        purpose: bookingForm.purpose.trim(),
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
        items: [
          {
            facility_id: Number(bookingForm.facility_id),
            quantity: qty,
          },
        ],
      };

      const res = await api.reserveFacility(payload);

      if (!res.success) {
        showNotice(
          res.message || 'Pengajuan peminjaman gagal dikirim.',
          'error'
        );
        return;
      }

      const nim = bookingForm.borrower_nim.trim();
      setVerifiedNim(nim);
      try {
        sessionStorage.setItem('student_nim', nim);
      } catch (err) {}

      setBookingForm((prev) => ({
        ...prev,
        purpose: '',
        start_time: '',
        end_time: '',
        quantity: 1,
      }));

      showNotice(
        'Pengajuan peminjaman berhasil terkirim ke database! Status saat ini: MENUNGGU KONFIRMASI ADMIN.',
        'success'
      );
      setActiveTab('histori');
      await fetchReservationsByNim(nim);
    } finally {
      setSubmittingBooking(false);
    }
  };

  // Cancel / Delete Pending Reservation in Database
  const handleDeleteReservation = async (id) => {
    if (
      !window.confirm(
        'Apakah Anda yakin ingin membatalkan pengajuan peminjaman ini?'
      )
    ) {
      return;
    }

    const res = await api.cancelReservation(id, verifiedNim);
    if (res.success) {
      setReservations((prev) => prev.filter((r) => r.reservation_id !== id));
      showNotice('Pengajuan berhasil dibatalkan.', 'success');
    } else {
      showNotice(res.message || 'Gagal membatalkan pengajuan.', 'error');
    }
  };

  // Submit Verifikasi NIM
  const handleVerifyNimSubmit = async (e) => {
    e.preventDefault();
    const trimmed = inputNim.trim();
    if (!trimmed) {
      showNotice('Mohon masukkan NIM Anda!', 'error');
      return;
    }
    setVerifiedNim(trimmed);
    try {
      sessionStorage.setItem('student_nim', trimmed);
    } catch (err) {}
    showNotice(
      `Menampilkan riwayat peminjaman untuk NIM: ${trimmed}`,
      'success'
    );
    setActiveTab('histori');
    await fetchReservationsByNim(trimmed);
  };

  const renderStatusBadge = (status) => {
    if (status === 'approved') {
      return (
        <span
          style={{
            color: '#166534',
            fontWeight: '800',
            backgroundColor: '#dcfce7',
            padding: '0.25rem 0.6rem',
            borderRadius: '6px',
            display: 'inline-block',
          }}
        >
          DISETUJUI
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span
          style={{
            color: '#991b1b',
            fontWeight: '800',
            backgroundColor: '#fee2e2',
            padding: '0.25rem 0.6rem',
            borderRadius: '6px',
            display: 'inline-block',
          }}
        >
          DITOLAK
        </span>
      );
    }
    return (
      <span
        style={{
          color: '#92400e',
          fontWeight: '800',
          backgroundColor: '#fef3c7',
          padding: '0.25rem 0.6rem',
          borderRadius: '6px',
          display: 'inline-block',
        }}
      >
        MENUNGGU KONFIRMASI
      </span>
    );
  };

  return (
    <div
      style={{
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        fontFamily: "'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
        color: '#1e293b',
      }}
    >
      {/* BANNER NOTIFIKASI */}
      {notification && (
        <div
          role="alert"
          style={{
            backgroundColor:
              notification.type === 'error' ? '#fee2e2' : '#dcfce7',
            color: notification.type === 'error' ? '#991b1b' : '#166534',
            padding: '0.85rem 1.5rem',
            textAlign: 'center',
            fontWeight: '700',
            fontSize: '0.9rem',
            borderBottom:
              notification.type === 'error'
                ? '1px solid #fecaca'
                : '1px solid #bbf7d0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 1100,
          }}
        >
          <span>
            {notification.type === 'error' ? '⚠️ ' : '✅ '}
            {notification.text}
          </span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            style={{
              background: 'none',
              border: 'none',
              color: notification.type === 'error' ? '#991b1b' : '#166534',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* NAVBAR UTAMA */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 2rem',
          backgroundColor: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          position: 'sticky',
          top: notification ? '45px' : 0,
          zIndex: 1000,
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <img
            src="/Logo.bipa.png.jpeg"
            alt="Logo"
            onClick={() => setActiveTab('home')}
            style={{ height: '35px', cursor: 'pointer', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div
            style={{
              display: 'flex',
              gap: '1.5rem',
              fontWeight: '600',
              fontSize: '0.95rem',
            }}
          >
            <span
              onClick={() => setActiveTab('home')}
              style={{
                cursor: 'pointer',
                color: activeTab === 'home' ? '#2563eb' : '#64748b',
              }}
            >
              Dashboard
            </span>
            <span
              onClick={() => setActiveTab('fasilitas')}
              style={{
                cursor: 'pointer',
                color:
                  activeTab === 'fasilitas' || activeTab === 'detail'
                    ? '#2563eb'
                    : '#64748b',
              }}
            >
              Fasilitas
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (verifiedNim) {
              setActiveTab('histori');
            } else {
              setActiveTab('verify-nim');
            }
          }}
          style={{
            backgroundColor: '#1e1b4b',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1.25rem',
            borderRadius: '9999px',
            fontWeight: '600',
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          🔍 Histori
        </button>
      </header>

      {/* KONTEN HALAMAN */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* --- TAB 1: HOME / DASHBOARD --- */}
        {activeTab === 'home' && (
          <div>
            <div
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                color: '#fff',
                textAlign: 'center',
                padding: '4rem 1.5rem',
                backgroundImage:
                  'linear-gradient(rgba(50, 59, 80, 0.75), rgba(56, 61, 73, 0.75)), url("/Bipa.png")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                marginBottom: '3rem',
              }}
            >
              <p
                style={{
                  fontSize: '0.85rem',
                  letterSpacing: '2px',
                  fontWeight: '600',
                  color: '#60a5fa',
                  marginBottom: '0.5rem',
                }}
              >
                WELCOME TO NUMKAI
              </p>
              <h1
                style={{
                  fontSize: '2.2rem',
                  fontWeight: '800',
                  marginBottom: '1.5rem',
                }}
              >
                FACILITY BOOKING SYSTEM <br />
                STMIK BINA PATRIA
              </h1>
              <button
                type="button"
                onClick={() => setActiveTab('fasilitas')}
                style={{
                  backgroundColor: '#3730a3',
                  color: '#fff',
                  border: 'none',
                  padding: '0.75rem 2rem',
                  borderRadius: '8px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  fontSize: '1rem',
                }}
              >
                BOOKING →
              </button>
            </div>

            {/* Cara Meminjam */}
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <h2
                style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '3rem',
                }}
              >
                Cara Meminjam
              </h2>
              <div
                style={{
                  position: 'relative',
                  maxWidth: '950px',
                  margin: '0 auto',
                  padding: '0 1rem',
                }}
              >
                <svg
                  style={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    width: '100%',
                    height: '90px',
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                  viewBox="0 0 1000 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 125,20 L 375,70 L 625,20 L 875,70"
                    fill="none"
                    stroke="#1e1b4b"
                    strokeWidth="3"
                  />
                </svg>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '1rem',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {[
                    {
                      step: '1',
                      title: 'Pilih Fasilitas',
                      desc: 'Cari fasilitas yang dibutuhkan dan periksa ketersediaannya.',
                      offset: '0px',
                    },
                    {
                      step: '2',
                      title: 'Isi Formulir',
                      desc: 'Pilih tanggal, waktu, dan tuliskan tujuan peminjaman.',
                      offset: '50px',
                    },
                    {
                      step: '3',
                      title: 'Kirim Pengajuan',
                      desc: 'Periksa data, lalu kirim permohonan untuk ditinjau admin.',
                      offset: '0px',
                    },
                    {
                      step: '4',
                      title: 'Tunggu Penyetujuan',
                      desc: 'Pantau status pengajuan menggunakan NIM dan gunakan fasilitas.',
                      offset: '50px',
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      style={{ marginTop: item.offset, textAlign: 'center' }}
                    >
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          backgroundColor: '#1e1b4b',
                          color: '#fff',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: '700',
                          margin: '0 auto 0.75rem auto',
                        }}
                      >
                        {item.step}
                      </div>
                      <h4
                        style={{
                          fontWeight: '700',
                          marginBottom: '0.4rem',
                          fontSize: '0.95rem',
                        }}
                      >
                        {item.title}
                      </h4>
                      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Fitur Utama */}
            <div style={{ marginBottom: '4rem' }}>
              <h2
                style={{
                  textAlign: 'center',
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '1.5rem',
                }}
              >
                Fitur Utama
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1.5rem',
                }}
              >
                <div
                  onClick={() => setActiveTab('fasilitas')}
                  style={{
                    backgroundColor: '#3730a3',
                    color: '#fff',
                    padding: '2rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Mempermudah Peminjaman
                </div>
                <div
                  onClick={() => setActiveTab('fasilitas')}
                  style={{
                    backgroundColor: '#3730a3',
                    color: '#fff',
                    padding: '2rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Cek Ketersediaan
                </div>
                <div
                  onClick={() =>
                    setActiveTab(verifiedNim ? 'histori' : 'verify-nim')
                  }
                  style={{
                    backgroundColor: '#3730a3',
                    color: '#fff',
                    padding: '2rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Pantau Status
                </div>
              </div>
            </div>

            {/* Pengumuman Penting */}
            <div style={{ marginBottom: '3rem' }}>
              <h2
                style={{
                  textAlign: 'center',
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '1.5rem',
                }}
              >
                Pengumuman Penting
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                }}
              >
                {[
                  {
                    title: 'Informasi Hari Libur Kampus',
                    body: 'Kampus tutup pada hari Minggu dan tanggal merah. Peminjaman serta pengembalian fasilitas tidak dilayani pada hari tersebut.',
                  },
                  {
                    title: 'Batas Waktu Pengajuan',
                    body: 'Ajukan peminjaman fasilitas minimal 1 hari sebelum kegiatan agar admin dapat melakukan verifikasi jadwal dan ketersediaan stok.',
                  },
                  {
                    title: 'Tanggung Jawab Peminjam',
                    body: 'Peminjam wajib menjaga kebersihan dan kondisi fasilitas serta mengembalikannya tepat waktu sesuai jadwal yang disetujui.',
                  },
                ].map((info, i) => (
                  <div
                    key={i}
                    style={{
                      backgroundColor: '#3730a3',
                      color: '#fff',
                      padding: '1.25rem',
                      borderRadius: '10px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    <h4
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: '700',
                        marginBottom: '0.5rem',
                      }}
                    >
                      {info.title}
                    </h4>
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: '#cbd5e1',
                        lineHeight: '1.4',
                      }}
                    >
                      {info.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 2: FASILITAS --- */}
        {activeTab === 'fasilitas' && (
          <div>
            <h2
              style={{
                textAlign: 'center',
                fontSize: '1.8rem',
                fontWeight: '800',
                marginBottom: '1.5rem',
              }}
            >
              Daftar Sarana &amp; Prasarana
            </h2>

            {/* Search & Filter */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <input
                type="text"
                placeholder="Cari fasilitas, kategori, atau lokasi..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  minWidth: '260px',
                  fontSize: '0.9rem',
                }}
              />
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.9rem',
                  backgroundColor: '#fff',
                }}
              >
                <option value="">Semua Tipe</option>
                <option value="room">Ruangan</option>
                <option value="equipment">Peralatan</option>
                <option value="item">Barang</option>
              </select>
              <button
                type="button"
                onClick={fetchFacilities}
                style={{
                  backgroundColor: '#e2e8f0',
                  color: '#334155',
                  border: 'none',
                  padding: '0.65rem 1rem',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Refresh
              </button>
            </div>

            {loadingFacilities ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: '#64748b',
                }}
              >
                Memuat daftar fasilitas dari server...
              </div>
            ) : facilitiesError ? (
              <div
                style={{
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  textAlign: 'center',
                  marginBottom: '2rem',
                }}
              >
                <p style={{ margin: '0 0 1rem 0', fontWeight: '600' }}>
                  {facilitiesError}
                </p>
                <button
                  type="button"
                  onClick={fetchFacilities}
                  style={{
                    backgroundColor: '#991b1b',
                    color: '#fff',
                    border: 'none',
                    padding: '0.5rem 1.25rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Coba Lagi
                </button>
              </div>
            ) : currentFacilities.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#fff',
                  padding: '3rem',
                  borderRadius: '12px',
                  textAlign: 'center',
                  color: '#64748b',
                }}
              >
                Tidak ada fasilitas yang ditemukan.
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem',
                  }}
                >
                  {currentFacilities.map((item) => {
                    const isAvailable =
                      item.availability_status === 'available' &&
                      item.condition_status === 'good';
                    return (
                      <div
                        key={item.facility_id}
                        style={{
                          backgroundColor: '#fff',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <div style={{ position: 'relative' }}>
                            <img
                              src={getFacilityImage(item)}
                              alt={item.facility_name}
                              style={{
                                width: '100%',
                                height: '165px',
                                objectFit: 'cover',
                              }}
                              onError={(e) => {
                                e.target.src = '/Proyektor.jpg';
                              }}
                            />
                            <span
                              style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                padding: '0.25rem 0.65rem',
                                borderRadius: '9999px',
                                fontSize: '0.7rem',
                                fontWeight: '700',
                                backgroundColor: isAvailable
                                  ? '#16a34a'
                                  : '#dc2626',
                                color: '#fff',
                              }}
                            >
                              {isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
                            </span>
                          </div>
                          <div style={{ padding: '1rem' }}>
                            <h3
                              style={{
                                fontSize: '1rem',
                                fontWeight: '700',
                                margin: '0 0 0.35rem 0',
                              }}
                            >
                              {item.facility_name}
                            </h3>
                            <p
                              style={{
                                fontSize: '0.78rem',
                                color: '#64748b',
                                margin: '0 0 0.25rem 0',
                              }}
                            >
                              📍 {item.location || 'Lokasi kampus'}
                            </p>
                            <p
                              style={{
                                fontSize: '0.75rem',
                                color: '#475569',
                                margin: 0,
                              }}
                            >
                              Stok: <strong>{item.quantity}</strong>
                              {item.capacity
                                ? ` • Kapasitas: ${item.capacity} orang`
                                : ''}
                            </p>
                          </div>
                        </div>
                        <div
                          style={{
                            padding: '0 1rem 1rem 1rem',
                            display: 'flex',
                            gap: '0.5rem',
                            justifyContent: 'flex-end',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFacilityDetail(item);
                              setActiveTab('detail');
                            }}
                            style={{
                              backgroundColor: '#3730a3',
                              color: '#fff',
                              border: 'none',
                              padding: '0.45rem 0.85rem',
                              borderRadius: '6px',
                              fontWeight: '600',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                            }}
                          >
                            Lihat Detail
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '0.5rem',
                      backgroundColor: '#f1f5f9',
                      padding: '0.75rem 1.25rem',
                      borderRadius: '9999px',
                      width: 'fit-content',
                      margin: '0 auto 3rem auto',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={safePage === 1}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: safePage === 1 ? '#cbd5e1' : '#1e1b4b',
                        fontWeight: '800',
                        cursor: safePage === 1 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (num) => (
                        <button
                          type="button"
                          key={num}
                          onClick={() => setCurrentPage(num)}
                          style={{
                            backgroundColor:
                              safePage === num ? '#3730a3' : 'transparent',
                            color: safePage === num ? '#fff' : '#334155',
                            border: 'none',
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '700',
                          }}
                        >
                          {num}
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      disabled={safePage === totalPages}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: safePage === totalPages ? '#cbd5e1' : '#1e1b4b',
                        fontWeight: '800',
                        cursor:
                          safePage === totalPages ? 'not-allowed' : 'pointer',
                      }}
                    >
                      &gt;
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* --- TAB: DETAIL FASILITAS --- */}
        {activeTab === 'detail' && selectedFacilityDetail && (
          <div
            style={{
              backgroundColor: '#fff',
              padding: '2rem',
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              maxWidth: '820px',
              margin: '0 auto',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1.5rem',
                marginBottom: '2rem',
              }}
            >
              <img
                src={getFacilityImage(selectedFacilityDetail)}
                alt={selectedFacilityDetail.facility_name}
                style={{
                  width: '100%',
                  height: '210px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                }}
                onError={(e) => {
                  e.target.src = '/Proyektor.jpg';
                }}
              />
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '1.5px solid #e2e8f0',
                }}
              >
                <h4
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    marginBottom: '0.75rem',
                    marginTop: 0,
                  }}
                >
                  Jadwal Booking Aktif:
                </h4>
                <div style={{ overflowY: 'auto', maxHeight: '155px' }}>
                  {loadingSchedule ? (
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Memuat jadwal...
                    </p>
                  ) : (
                    <table
                      style={{
                        width: '100%',
                        fontSize: '0.75rem',
                        borderCollapse: 'collapse',
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            borderBottom: '1px solid #cbd5e1',
                            color: '#64748b',
                            textAlign: 'left',
                          }}
                        >
                          <th style={{ padding: '0.3rem 0.25rem' }}>Mulai</th>
                          <th style={{ padding: '0.3rem 0.25rem' }}>Selesai</th>
                          <th style={{ padding: '0.3rem 0.25rem' }}>Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {facilitySchedules.length === 0 ? (
                          <tr>
                            <td
                              colSpan="3"
                              style={{
                                textAlign: 'center',
                                padding: '0.75rem',
                                color: '#64748b',
                              }}
                            >
                              Belum ada jadwal booking aktif
                            </td>
                          </tr>
                        ) : (
                          facilitySchedules.map((slot) => (
                            <tr
                              key={slot.reservation_id}
                              style={{ borderBottom: '1px solid #f1f5f9' }}
                            >
                              <td style={{ padding: '0.35rem 0.25rem' }}>
                                {formatDateTime(slot.start_time)}
                              </td>
                              <td style={{ padding: '0.35rem 0.25rem' }}>
                                {formatDateTime(slot.end_time)}
                              </td>
                              <td style={{ padding: '0.35rem 0.25rem' }}>
                                {slot.quantity}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#f1f5f9',
                padding: '1.5rem',
                borderRadius: '12px',
                textAlign: 'center',
                marginBottom: '2rem',
              }}
            >
              <h3
                style={{
                  fontSize: '1.15rem',
                  fontWeight: '800',
                  marginBottom: '0.5rem',
                }}
              >
                Informasi Detail {selectedFacilityDetail.facility_name}
              </h3>
              <p
                style={{
                  fontSize: '0.82rem',
                  color: '#475569',
                  marginBottom: '0.75rem',
                }}
              >
                Lokasi: <strong>{selectedFacilityDetail.location || '-'}</strong>{' '}
                | Stok: <strong>{selectedFacilityDetail.quantity}</strong>
                {selectedFacilityDetail.capacity
                  ? ` | Kapasitas: ${selectedFacilityDetail.capacity} orang`
                  : ''}
              </p>
              <p
                style={{
                  fontSize: '0.85rem',
                  color: '#334155',
                  lineHeight: '1.6',
                  margin: 0,
                }}
              >
                {selectedFacilityDetail.description ||
                  'Fasilitas kampus yang dapat dipinjam oleh civitas akademika STMIK Bina Patria.'}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '1rem',
              }}
            >
              {selectedFacilityDetail.availability_status === 'available' &&
              selectedFacilityDetail.condition_status === 'good' ? (
                <button
                  type="button"
                  onClick={() => openBookingForFacility(selectedFacilityDetail)}
                  style={{
                    backgroundColor: '#3730a3',
                    color: '#fff',
                    border: 'none',
                    padding: '0.85rem 3rem',
                    borderRadius: '10px',
                    fontWeight: '800',
                    fontSize: '1rem',
                    cursor: 'pointer',
                  }}
                >
                  BOOKING
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  style={{
                    backgroundColor: '#94a3b8',
                    color: '#fff',
                    border: 'none',
                    padding: '0.85rem 2rem',
                    borderRadius: '10px',
                    fontWeight: '700',
                    cursor: 'not-allowed',
                  }}
                >
                  Sedang Tidak Tersedia
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('fasilitas')}
                style={{
                  backgroundColor: '#e2e8f0',
                  color: '#475569',
                  border: 'none',
                  padding: '0.85rem 1.5rem',
                  borderRadius: '10px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Kembali
              </button>
            </div>
          </div>
        )}

        {/* --- TAB: VERIFIKASI NIM --- */}
        {activeTab === 'verify-nim' && (
          <div
            style={{
              backgroundColor: '#fff',
              padding: '2.5rem',
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              maxWidth: '450px',
              margin: '3rem auto',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                fontSize: '1.5rem',
                fontWeight: '800',
                marginBottom: '0.5rem',
              }}
            >
              Verifikasi NIM
            </h2>
            <p
              style={{
                fontSize: '0.85rem',
                color: '#64748b',
                marginBottom: '1.5rem',
              }}
            >
              Masukkan NIM Anda untuk mengakses riwayat dan memantau status
              persetujuan pengajuan.
            </p>

            <form onSubmit={handleVerifyNimSubmit}>
              <div style={{ marginBottom: '1.25rem', textAlign: 'left' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    marginBottom: '0.4rem',
                  }}
                >
                  NIM Mahasiswa
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 220101"
                  value={inputNim}
                  onChange={(e) => setInputNim(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <button
                type="submit"
                style={{
                  width: '100%',
                  backgroundColor: '#1e1b4b',
                  color: '#fff',
                  border: 'none',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  marginBottom: '1rem',
                }}
              >
                Masuk ke Histori
              </button>
            </form>
          </div>
        )}

        {/* --- TAB 3: FORMULIR PENGAJUAN PEMINJAMAN --- */}
        {activeTab === 'booking' && (
          <div
            style={{
              backgroundColor: '#fff',
              padding: '2.5rem',
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              maxWidth: '750px',
              margin: '0 auto',
            }}
          >
            <h2
              style={{
                fontSize: '1.5rem',
                fontWeight: '800',
                marginBottom: '1.5rem',
                color: '#0f172a',
              }}
            >
              Formulir Pengajuan Peminjaman
            </h2>

            <form onSubmit={handleBookingSubmit}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr',
                  gap: '1rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      marginBottom: '0.5rem',
                      color: '#1e293b',
                    }}
                  >
                    Fasilitas yang Dipilih *
                  </label>
                  <select
                    required
                    value={bookingForm.facility_id}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        facility_id: e.target.value,
                        quantity: 1,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#fff',
                      fontWeight: '600',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="">-- Pilih Fasilitas --</option>
                    {availableFacilities.map((fac) => (
                      <option key={fac.facility_id} value={fac.facility_id}>
                        {fac.facility_name} (Stok: {fac.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      marginBottom: '0.5rem',
                      color: '#1e293b',
                    }}
                  >
                    Jumlah Pinjam *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={selectedBookingFacility?.quantity || 1}
                    required
                    value={bookingForm.quantity}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        quantity: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      marginBottom: '0.5rem',
                      color: '#1e293b',
                    }}
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dewi Nurjannah"
                    value={bookingForm.borrower_name}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        borrower_name: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      marginBottom: '0.5rem',
                      color: '#1e293b',
                    }}
                  >
                    NIM *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 220101"
                    value={bookingForm.borrower_nim}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        borrower_nim: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1e293b',
                  }}
                >
                  Nomor WhatsApp / HP *
                </label>
                <input
                  type="text"
                  required
                  placeholder="081234567890"
                  value={bookingForm.borrower_phone}
                  onChange={(e) =>
                    setBookingForm({
                      ...bookingForm,
                      borrower_phone: e.target.value,
                    })
                  }
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1e293b',
                  }}
                >
                  Keperluan Peminjaman *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Praktikum Jaringan"
                  value={bookingForm.purpose}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, purpose: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  marginBottom: '2rem',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      marginBottom: '0.5rem',
                      color: '#1e293b',
                    }}
                  >
                    Waktu Mulai *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={bookingForm.start_time}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        start_time: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      marginBottom: '0.5rem',
                      color: '#1e293b',
                    }}
                  >
                    Waktu Selesai *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={bookingForm.end_time}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        end_time: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <button
                  type="submit"
                  disabled={submittingBooking}
                  style={{
                    flex: 1,
                    backgroundColor: submittingBooking ? '#60a5fa' : '#2563eb',
                    color: '#fff',
                    border: 'none',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    fontWeight: '800',
                    fontSize: '0.95rem',
                    cursor: submittingBooking ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)',
                  }}
                >
                  {submittingBooking ? 'MENGIRIM...' : 'KIRIM PENGAJUAN'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('fasilitas')}
                  style={{
                    backgroundColor: '#e2e8f0',
                    color: '#475569',
                    border: 'none',
                    padding: '0.85rem 2rem',
                    borderRadius: '8px',
                    fontWeight: '700',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- TAB 4: HISTORI PEMINJAMAN --- */}
        {activeTab === 'histori' && (
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <h2
                style={{
                  fontSize: '1.5rem',
                  fontWeight: '800',
                  color: '#0f172a',
                  margin: 0,
                }}
              >
                Histori Peminjaman (NIM: {verifiedNim})
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => fetchReservationsByNim(verifiedNim)}
                  style={{
                    backgroundColor: '#e2e8f0',
                    color: '#1e293b',
                    border: 'none',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                  }}
                >
                  Refresh Status
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInputNim(verifiedNim);
                    setActiveTab('verify-nim');
                  }}
                  style={{
                    background: 'none',
                    border: '1px solid #cbd5e1',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                  }}
                >
                  Ganti NIM
                </button>
              </div>
            </div>

            {loadingReservations ? (
              <div
                style={{
                  backgroundColor: '#fff',
                  padding: '3rem',
                  borderRadius: '16px',
                  textAlign: 'center',
                  color: '#64748b',
                }}
              >
                Memuat riwayat peminjaman...
              </div>
            ) : reservations.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#fff',
                  padding: '3rem',
                  borderRadius: '16px',
                  textAlign: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  marginBottom: '2rem',
                }}
              >
                <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                  Belum ada riwayat peminjaman untuk NIM tersebut.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                  marginBottom: '2rem',
                }}
              >
                {reservations.map((res) => {
                  const firstItem =
                    Array.isArray(res.items) && res.items.length > 0
                      ? res.items[0]
                      : null;
                  const facilityNames =
                    Array.isArray(res.items) && res.items.length > 0
                      ? res.items
                          .map((i) => `${i.facility_name} (×${i.quantity})`)
                          .join(', ')
                      : '-';
                  const matchedFacility = facilities.find(
                    (f) => f.facility_id === firstItem?.facility_id
                  );
                  const imgSrc = getFacilityImage(
                    firstItem?.image_url
                      ? { image_url: firstItem.image_url }
                      : matchedFacility
                  );

                  return (
                    <div
                      key={res.reservation_id}
                      style={{
                        backgroundColor: '#fff',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                        display: 'grid',
                        gridTemplateColumns: '200px 1fr',
                        gap: '1.5rem',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <img
                          src={imgSrc}
                          alt={facilityNames}
                          style={{
                            width: '100%',
                            height: '130px',
                            objectFit: 'cover',
                            borderRadius: '10px',
                            marginBottom: '0.75rem',
                          }}
                          onError={(e) => {
                            e.target.src = '/Proyektor.jpg';
                          }}
                        />
                        {res.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteReservation(res.reservation_id)
                            }
                            style={{
                              width: '100%',
                              backgroundColor: '#dc2626',
                              color: '#fff',
                              border: 'none',
                              padding: '0.5rem',
                              borderRadius: '8px',
                              fontWeight: '700',
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            BATALKAN PENGAJUAN
                          </button>
                        )}
                      </div>

                      <div>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '0.5rem',
                            backgroundColor: '#f1f5f9',
                            padding: '0.75rem',
                            borderRadius: '8px',
                            marginBottom: '1rem',
                            textAlign: 'center',
                            fontSize: '0.8rem',
                          }}
                        >
                          <div>
                            <strong
                              style={{
                                display: 'block',
                                color: '#64748b',
                                fontSize: '0.7rem',
                              }}
                            >
                              Fasilitas
                            </strong>
                            <span>{facilityNames}</span>
                          </div>
                          <div>
                            <strong
                              style={{
                                display: 'block',
                                color: '#64748b',
                                fontSize: '0.7rem',
                              }}
                            >
                              Peminjam
                            </strong>
                            <span>{res.borrower_name}</span>
                          </div>
                          <div>
                            <strong
                              style={{
                                display: 'block',
                                color: '#64748b',
                                fontSize: '0.7rem',
                              }}
                            >
                              Keperluan
                            </strong>
                            <span>{res.purpose}</span>
                          </div>
                          <div>
                            <strong
                              style={{
                                display: 'block',
                                color: '#64748b',
                                fontSize: '0.7rem',
                                marginBottom: '0.2rem',
                              }}
                            >
                              Status Admin
                            </strong>
                            {renderStatusBadge(res.status)}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr',
                            gap: '0.75rem',
                            textAlign: 'center',
                          }}
                        >
                          <div
                            style={{
                              backgroundColor: '#f8fafc',
                              padding: '0.5rem',
                              borderRadius: '6px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            <span
                              style={{
                                display: 'block',
                                fontSize: '0.7rem',
                                color: '#64748b',
                                fontWeight: '600',
                              }}
                            >
                              Waktu Mulai
                            </span>
                            <span
                              style={{ fontSize: '0.8rem', fontWeight: '700' }}
                            >
                              {formatDateTime(res.start_time)}
                            </span>
                          </div>
                          <div
                            style={{
                              backgroundColor: '#f8fafc',
                              padding: '0.5rem',
                              borderRadius: '6px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            <span
                              style={{
                                display: 'block',
                                fontSize: '0.7rem',
                                color: '#64748b',
                                fontWeight: '600',
                              }}
                            >
                              Waktu Selesai
                            </span>
                            <span
                              style={{ fontSize: '0.8rem', fontWeight: '700' }}
                            >
                              {formatDateTime(res.end_time)}
                            </span>
                          </div>
                          <div
                            style={{
                              backgroundColor: '#f8fafc',
                              padding: '0.5rem',
                              borderRadius: '6px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            <span
                              style={{
                                display: 'block',
                                fontSize: '0.7rem',
                                color: '#64748b',
                                fontWeight: '600',
                              }}
                            >
                              No. HP
                            </span>
                            <span
                              style={{ fontSize: '0.8rem', fontWeight: '700' }}
                            >
                              {res.borrower_phone || '-'}
                            </span>
                          </div>
                        </div>

                        {res.admin_notes && (
                          <div
                            style={{
                              marginTop: '0.75rem',
                              fontSize: '0.8rem',
                              backgroundColor: '#f8fafc',
                              padding: '0.5rem 0.75rem',
                              borderRadius: '6px',
                              borderLeft: '3px solid #3730a3',
                              color: '#334155',
                            }}
                          >
                            <strong>Catatan Admin:</strong> {res.admin_notes}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TOMBOL AJUKAN PEMINJAMAN DI BAWAH HISTORI */}
            <div style={{ textAlign: 'right', marginTop: '2rem' }}>
              <button
                type="button"
                onClick={() => openBookingForFacility()}
                style={{
                  backgroundColor: '#1e1b4b',
                  color: '#fff',
                  border: 'none',
                  padding: '0.85rem 2.5rem',
                  borderRadius: '10px',
                  fontWeight: '800',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(30, 27, 75, 0.3)',
                }}
              >
                AJUKAN PEMINJAMAN
              </button>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER UTAMA */}
      <footer
        style={{
          backgroundColor: '#0f172a',
          color: '#fff',
          padding: '3rem 2rem',
          marginTop: '4rem',
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: '2rem',
          }}
        >
          <div>
            <h3
              style={{
                fontSize: '1.1rem',
                fontWeight: '700',
                marginBottom: '0.75rem',
              }}
            >
              TENTANG NUMKAI
            </h3>
            <p
              style={{
                fontSize: '0.85rem',
                color: '#94a3b8',
                lineHeight: '1.6',
                maxWidth: '500px',
              }}
            >
              Sistem informasi peminjaman fasilitas STMIK BINA PATRIA adalah
              platform digital yang memudahkan proses peminjaman dan pengelolaan
              fasilitas di lingkungan kampus.
            </p>
          </div>
          <div>
            <h3
              style={{
                fontSize: '1.1rem',
                fontWeight: '700',
                marginBottom: '0.75rem',
              }}
            >
              Contact Person
            </h3>
            <p
              style={{
                fontSize: '0.85rem',
                color: '#94a3b8',
                lineHeight: '1.6',
              }}
            >
              Admin Layanan Kampus
              <br />
              Email: support@stmikbinapatria.ac.id
              <br />
              WhatsApp: 0812-3456-7890
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserDashboard;
