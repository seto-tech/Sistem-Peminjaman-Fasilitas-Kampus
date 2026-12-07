import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, getFacilityImage, formatDateTime } from '../utils/api';
import './AdminDashboardBlue.css';

const EMPTY_FACILITY_FORM = {
  facility_name: '',
  facility_type: 'equipment',
  category: '',
  location: '',
  quantity: 1,
  capacity: '',
  condition_status: 'good',
  availability_status: 'available',
  description: '',
};

const FACILITY_TYPE_LABELS = {
  room: 'Ruangan',
  equipment: 'Peralatan',
  item: 'Barang',
};

const CONDITION_LABELS = {
  good: 'Baik',
  damaged: 'Rusak',
  maintenance: 'Perawatan',
};

const AdminDashboardBlue = () => {
  const navigate = useNavigate();
  const [adminProfile, setAdminProfile] = useState(() => api.getAdminData());
  const [activeSection, setActiveSection] = useState('overview');
  const [barangList, setBarangList] = useState([]);
  const [reservasiList, setReservasiList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [successBanner, setSuccessBanner] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [reservasiFilter, setReservasiFilter] = useState('All');

  // Facility Modal (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState(null);
  const [facilityForm, setFacilityForm] = useState(EMPTY_FACILITY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [processingReservationId, setProcessingReservationId] = useState(null);

  const showToast = (msg, isError = false) => {
    if (isError) {
      setErrorBanner(msg);
      setSuccessBanner('');
    } else {
      setSuccessBanner(msg);
      setErrorBanner('');
    }
  };

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      const meRes = await api.getMe();
      if (!meRes.success) {
        if (meRes.status === 401) {
          await api.logout();
          navigate('/login', { replace: true });
          return;
        }
        setErrorBanner(meRes.message || 'Gagal memverifikasi sesi admin.');
      } else if (meRes.data) {
        setAdminProfile(meRes.data);
      }

      const [facilitiesRes, reservationsRes] = await Promise.all([
        api.getFacilities(),
        api.adminReservationsList(),
      ]);

      if (facilitiesRes.status === 401 || reservationsRes.status === 401) {
        await api.logout();
        navigate('/login', { replace: true });
        return;
      }

      if (facilitiesRes.success && Array.isArray(facilitiesRes.data)) {
        setBarangList(facilitiesRes.data);
      } else {
        setErrorBanner(facilitiesRes.message || 'Gagal memuat daftar fasilitas.');
      }

      if (reservationsRes.success && Array.isArray(reservationsRes.data)) {
        setReservasiList(reservationsRes.data);
      } else {
        setErrorBanner(
          reservationsRes.message || 'Gagal memuat daftar reservasi.'
        );
      }
    } catch (error) {
      setErrorBanner('Terjadi kesalahan saat memuat data dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLogout = async () => {
    await api.logout();
    navigate('/login', { replace: true });
  };

  const openAddModal = () => {
    setEditingFacility(null);
    setFacilityForm(EMPTY_FACILITY_FORM);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = (facility) => {
    setEditingFacility(facility);
    setFacilityForm({
      facility_name: facility.facility_name || '',
      facility_type: facility.facility_type || 'equipment',
      category: facility.category || '',
      location: facility.location || '',
      quantity: facility.quantity ?? 1,
      capacity: facility.capacity ?? '',
      condition_status: facility.condition_status || 'good',
      availability_status: facility.availability_status || 'available',
      description: facility.description || '',
    });
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleSaveFacility = async (e) => {
    e.preventDefault();
    if (!facilityForm.facility_name.trim()) return;

    setSubmitting(true);
    setErrorBanner('');

    const payload = {
      facility_name: facilityForm.facility_name.trim(),
      facility_type: facilityForm.facility_type,
      category: facilityForm.category.trim() || null,
      location: facilityForm.location.trim() || null,
      quantity: Math.max(1, Number(facilityForm.quantity) || 1),
      capacity:
        facilityForm.capacity !== '' && facilityForm.capacity !== null
          ? Number(facilityForm.capacity)
          : null,
      condition_status: facilityForm.condition_status || 'good',
      availability_status: facilityForm.availability_status || 'available',
      description: facilityForm.description.trim() || null,
    };

    try {
      let result;
      if (editingFacility) {
        result = await api.updateFacility(editingFacility.facility_id, payload);
      } else {
        result = await api.createFacility(payload);
      }

      if (!result?.success) {
        if (result?.status === 401) {
          await api.logout();
          navigate('/login', { replace: true });
          return;
        }
        showToast(result?.message || 'Gagal menyimpan fasilitas.', true);
        return;
      }

      const targetId = editingFacility
        ? editingFacility.facility_id
        : result.data?.facility_id;

      let uploadWarning = '';
      if (imageFile && targetId) {
        const existingPrimary = editingFacility?.images?.[0];
        const uploadRes = existingPrimary
          ? await api.replaceFacilityImage(
              targetId,
              existingPrimary.image_id,
              imageFile
            )
          : await api.uploadFacilityImage(targetId, imageFile, true);

        if (!uploadRes?.success) {
          uploadWarning = ` (Catatan foto: ${uploadRes?.message || 'gagal diunggah'})`;
        }
      }

      const refreshed = await api.getFacilities();
      if (refreshed?.success && Array.isArray(refreshed.data)) {
        setBarangList(refreshed.data);
      }

      setIsModalOpen(false);
      setEditingFacility(null);
      setFacilityForm(EMPTY_FACILITY_FORM);
      setImageFile(null);
      showToast(
        (editingFacility
          ? 'Fasilitas berhasil diperbarui!'
          : 'Fasilitas berhasil ditambahkan!') + uploadWarning
      );
    } catch (error) {
      showToast('Gagal terhubung ke server.', true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (facility) => {
    const nextStatus =
      facility.availability_status === 'available' ? 'unavailable' : 'available';

    const res = await api.updateFacility(facility.facility_id, {
      availability_status: nextStatus,
    });

    if (res.status === 401) {
      await api.logout();
      navigate('/login', { replace: true });
      return;
    }

    if (res?.success) {
      setBarangList((prev) =>
        prev.map((item) =>
          item.facility_id === facility.facility_id
            ? { ...item, availability_status: nextStatus }
            : item
        )
      );
      showToast(
        `Status "${facility.facility_name}" diubah menjadi ${
          nextStatus === 'available' ? 'Tersedia' : 'Tidak Tersedia'
        }.`
      );
    } else {
      showToast(res?.message || 'Gagal mengubah status fasilitas.', true);
    }
  };

  const handleDeleteFacility = async (facility) => {
    if (
      !window.confirm(
        `Yakin ingin menghapus fasilitas "${facility.facility_name}" dari database?`
      )
    ) {
      return;
    }

    const result = await api.deleteFacility(facility.facility_id);
    if (result.status === 401) {
      await api.logout();
      navigate('/login', { replace: true });
      return;
    }

    if (result?.success) {
      setBarangList((prev) =>
        prev.filter((item) => item.facility_id !== facility.facility_id)
      );
      showToast(`Fasilitas "${facility.facility_name}" berhasil dihapus.`);
    } else {
      showToast(result?.message || 'Gagal menghapus fasilitas.', true);
    }
  };

  const handleProcessReservasi = async (reservationId, status) => {
    const defaultNote = status === 'approved' ? 'Disetujui oleh admin' : 'Ditolak oleh admin';
    const promptMsg =
      status === 'approved'
        ? 'Masukkan catatan persetujuan (opsional):'
        : 'Masukkan alasan penolakan (opsional):';
    const adminNotes = window.prompt(promptMsg, defaultNote);
    if (adminNotes === null) return; // user clicked Cancel

    setProcessingReservationId(reservationId);
    try {
      const result = await api.updateReservationStatus(
        reservationId,
        status,
        adminNotes
      );

      if (result.status === 401) {
        await api.logout();
        navigate('/login', { replace: true });
        return;
      }

      if (result?.success) {
        const refreshed = await api.adminReservationsList();
        if (refreshed?.success && Array.isArray(refreshed.data)) {
          setReservasiList(refreshed.data);
        }
        showToast(
          status === 'approved'
            ? 'Reservasi berhasil disetujui!'
            : 'Reservasi berhasil ditolak!'
        );
      } else {
        showToast(result?.message || 'Gagal memperbarui status reservasi.', true);
      }
    } catch (error) {
      showToast('Gagal terhubung ke server.', true);
    } finally {
      setProcessingReservationId(null);
    }
  };

  const uniqueCategories = [
    ...new Set(barangList.map((item) => item.category).filter(Boolean)),
  ];

  const filteredBarang = barangList.filter((item) => {
    const nama = (item.facility_name || '').toLowerCase();
    const lokasi = (item.location || '').toLowerCase();
    const q = searchTerm.toLowerCase();
    const matchesSearch = nama.includes(q) || lokasi.includes(q);
    const matchesCategory =
      categoryFilter === 'All' || item.category === categoryFilter;
    const matchesType =
      typeFilter === 'All' || item.facility_type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const filteredReservasi = reservasiList.filter((res) => {
    if (reservasiFilter === 'All') return true;
    return res.status === reservasiFilter;
  });

  const availableCount = barangList.filter(
    (f) => f.availability_status === 'available'
  ).length;
  const pendingCount = reservasiList.filter((r) => r.status === 'pending').length;

  const renderReservationItems = (res) => {
    if (Array.isArray(res.items) && res.items.length > 0) {
      return res.items
        .map((item) => `${item.facility_name} (×${item.quantity})`)
        .join(', ');
    }
    return res.facility_name || '-';
  };

  return (
    <div className="adminlte-wrapper">
      {/* Sidebar */}
      <aside className="adminlte-sidebar">
        <div className="sidebar-brand">
          <img
            src="/Logo.bipa.png.jpeg"
            alt="Logo"
            className="brand-logo"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <h2 className="brand-text">ADMIN NUMKAI</h2>
        </div>

        <ul className="sidebar-menu">
          <li className={activeSection === 'overview' ? 'active' : ''}>
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('overview');
              }}
            >
              Ringkasan Dashboard
            </a>
          </li>
          <li className={activeSection === 'facilities' ? 'active' : ''}>
            <a
              href="#facilities"
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('facilities');
              }}
            >
              Kelola Fasilitas ({barangList.length})
            </a>
          </li>
          <li className={activeSection === 'reservations' ? 'active' : ''}>
            <a
              href="#reservations"
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('reservations');
              }}
            >
              Pengajuan Reservasi ({pendingCount} Pending)
            </a>
          </li>
          <li>
            <Link to="/">Portal Mahasiswa</Link>
          </li>
        </ul>
      </aside>

      {/* Main Content */}
      <div className="adminlte-main">
        <header className="adminlte-navbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
              Sistem Peminjaman Fasilitas STMIK Bina Patria
            </span>
          </div>

          <div className="navbar-user">
            <button
              type="button"
              onClick={loadDashboardData}
              style={{
                backgroundColor: '#1e293b',
                color: '#cbd5e1',
                border: '1px solid #334155',
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              Refresh Data
            </button>
            <span className="user-name">
              {adminProfile?.name || adminProfile?.email || 'Administrator'}
            </span>
            <button
              type="button"
              className="logout-btn-lte"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="adminlte-content">
          <div className="content-header">
            <h1>Dashboard Administrator</h1>
            <div className="breadcrumb">
              Admin /{' '}
              {activeSection === 'overview'
                ? 'Ringkasan'
                : activeSection === 'facilities'
                ? 'Kelola Fasilitas'
                : 'Pengajuan Reservasi'}
            </div>
          </div>

          {errorBanner && (
            <div
              role="alert"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '0.8rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner('')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fca5a5',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ✕
              </button>
            </div>
          )}

          {successBanner && (
            <div
              style={{
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid #10b981',
                color: '#6ee7b7',
                padding: '0.8rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>{successBanner}</span>
              <button
                type="button"
                onClick={() => setSuccessBanner('')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6ee7b7',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ✕
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="card-lte" style={{ textAlign: 'center', padding: '3rem' }}>
              Memuat data dari database...
            </div>
          ) : (
            <>
              {/* Stat Boxes */}
              <div className="small-box-grid">
                <div className="small-box bg-info">
                  <h3>{barangList.length}</h3>
                  <p>Total Fasilitas Terdaftar</p>
                </div>
                <div className="small-box bg-success">
                  <h3>{availableCount}</h3>
                  <p>Fasilitas Tersedia</p>
                </div>
                <div className="small-box bg-warning">
                  <h3>{pendingCount}</h3>
                  <p>Reservasi Menunggu Konfirmasi</p>
                </div>
              </div>

              {/* Fasilitas Section */}
              {(activeSection === 'overview' || activeSection === 'facilities') && (
                <div className="card-lte">
                  <div className="card-header-lte">
                    <h3 className="card-title-lte">Daftar Fasilitas</h3>
                    <div className="card-tools" style={{ flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="input-lte"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Cari nama / lokasi..."
                      />
                      <select
                        className="input-lte"
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                      >
                        <option value="All">Semua Tipe</option>
                        <option value="room">Ruangan</option>
                        <option value="equipment">Peralatan</option>
                        <option value="item">Barang</option>
                      </select>
                      <select
                        className="input-lte"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                      >
                        <option value="All">Semua Kategori</option>
                        {uniqueCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={openAddModal}
                        style={{
                          backgroundColor: '#4f46e5',
                          color: '#fff',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '8px',
                          fontWeight: '600',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                      >
                        + Tambah Fasilitas
                      </button>
                    </div>
                  </div>

                  {filteredBarang.length === 0 ? (
                    <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem' }}>
                      Tidak ada fasilitas yang cocok.
                    </p>
                  ) : (
                    <div className="barang-grid-lte">
                      {filteredBarang.map((facility) => {
                        const isAvailable =
                          facility.availability_status === 'available';
                        return (
                          <div
                            key={facility.facility_id}
                            className="barang-item-card"
                          >
                            <div className="barang-img-box">
                              <img
                                src={getFacilityImage(facility)}
                                alt={facility.facility_name}
                                onError={(e) => {
                                  e.target.src = '/Proyektor.jpg';
                                }}
                              />
                              <span
                                className={`badge-status ${
                                  isAvailable ? 'tersedia' : 'dipinjam'
                                }`}
                              >
                                {isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
                              </span>
                            </div>
                            <div className="barang-desc-box">
                              <h4>{facility.facility_name}</h4>
                              <p>
                                {FACILITY_TYPE_LABELS[facility.facility_type] ||
                                  facility.facility_type}
                                {facility.category ? ` • ${facility.category}` : ''}
                                <br />
                                Lokasi: {facility.location || '-'}
                                <br />
                                Stok: {facility.quantity} | Kapasitas:{' '}
                                {facility.capacity ?? '-'} | Kondisi:{' '}
                                {CONDITION_LABELS[facility.condition_status] ||
                                  facility.condition_status}
                              </p>
                              <div
                                style={{
                                  display: 'flex',
                                  gap: '0.4rem',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <button
                                  type="button"
                                  className="btn-detail"
                                  style={{ flex: 1 }}
                                  onClick={() => openEditModal(facility)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(facility)}
                                  style={{
                                    flex: 1,
                                    backgroundColor: isAvailable
                                      ? '#d97706'
                                      : '#10b981',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '0.5rem',
                                    borderRadius: '6px',
                                    fontSize: '0.78rem',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {isAvailable ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteFacility(facility)}
                                  style={{
                                    backgroundColor: '#ef4444',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '0.5rem 0.7rem',
                                    borderRadius: '6px',
                                    fontSize: '0.78rem',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Hapus
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Reservasi Section */}
              {(activeSection === 'overview' ||
                activeSection === 'reservations') && (
                <div className="card-lte">
                  <div className="card-header-lte">
                    <h3 className="card-title-lte">Daftar Pengajuan Reservasi</h3>
                    <div className="card-tools">
                      <select
                        className="input-lte"
                        value={reservasiFilter}
                        onChange={(e) => setReservasiFilter(e.target.value)}
                      >
                        <option value="All">Semua Status</option>
                        <option value="pending">Menunggu</option>
                        <option value="approved">Disetujui</option>
                        <option value="rejected">Ditolak</option>
                      </select>
                    </div>
                  </div>

                  {filteredReservasi.length === 0 ? (
                    <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem' }}>
                      Belum ada pengajuan reservasi.
                    </p>
                  ) : (
                    <div className="table-responsive">
                      <table className="lte-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Fasilitas</th>
                            <th>Peminjam</th>
                            <th>Keperluan</th>
                            <th>Jadwal</th>
                            <th>Status</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredReservasi.map((res) => (
                            <tr key={res.reservation_id}>
                              <td>#{res.reservation_id}</td>
                              <td className="font-bold">
                                {renderReservationItems(res)}
                              </td>
                              <td>
                                <div>{res.borrower_name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                  NIM: {res.borrower_nim} • {res.borrower_phone}
                                </div>
                              </td>
                              <td>
                                <div>{res.purpose}</div>
                                {res.admin_notes && (
                                  <div
                                    style={{
                                      fontSize: '0.75rem',
                                      color: '#94a3b8',
                                      marginTop: '0.25rem',
                                    }}
                                  >
                                    Catatan: {res.admin_notes}
                                  </div>
                                )}
                              </td>
                              <td>
                                <div>{formatDateTime(res.start_time)}</div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                  s/d {formatDateTime(res.end_time)}
                                </div>
                              </td>
                              <td>
                                <span className={`status-pill ${res.status}`}>
                                  {res.status === 'approved'
                                    ? 'Disetujui'
                                    : res.status === 'rejected'
                                    ? 'Ditolak'
                                    : 'Menunggu'}
                                </span>
                              </td>
                              <td>
                                {res.status === 'pending' ? (
                                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                                    <button
                                      type="button"
                                      className="btn-approve"
                                      disabled={
                                        processingReservationId ===
                                        res.reservation_id
                                      }
                                      onClick={() =>
                                        handleProcessReservasi(
                                          res.reservation_id,
                                          'approved'
                                        )
                                      }
                                    >
                                      Setujui
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-reject"
                                      disabled={
                                        processingReservationId ===
                                        res.reservation_id
                                      }
                                      onClick={() =>
                                        handleProcessReservasi(
                                          res.reservation_id,
                                          'rejected'
                                        )
                                      }
                                    >
                                      Tolak
                                    </button>
                                  </div>
                                ) : (
                                  <span
                                    style={{
                                      color: '#64748b',
                                      fontSize: '0.78rem',
                                    }}
                                  >
                                    Selesai
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modal Tambah / Edit Fasilitas */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#0d1b2a',
              color: '#e2e8f0',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '1.5rem',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '480px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box',
            }}
          >
            <h3 style={{ marginTop: 0, color: '#fff' }}>
              {editingFacility ? 'Edit Fasilitas' : 'Tambah Fasilitas Baru'}
            </h3>
            <form onSubmit={handleSaveFacility}>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  Nama Fasilitas *
                </label>
                <input
                  type="text"
                  required
                  className="input-lte"
                  value={facilityForm.facility_name}
                  onChange={(e) =>
                    setFacilityForm({
                      ...facilityForm,
                      facility_name: e.target.value,
                    })
                  }
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    Tipe Fasilitas *
                  </label>
                  <select
                    className="input-lte"
                    value={facilityForm.facility_type}
                    onChange={(e) =>
                      setFacilityForm({
                        ...facilityForm,
                        facility_type: e.target.value,
                      })
                    }
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  >
                    <option value="room">Ruangan (room)</option>
                    <option value="equipment">Peralatan (equipment)</option>
                    <option value="item">Barang (item)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    Kategori
                  </label>
                  <input
                    type="text"
                    className="input-lte"
                    placeholder="Contoh: Elektronik"
                    value={facilityForm.category}
                    onChange={(e) =>
                      setFacilityForm({
                        ...facilityForm,
                        category: e.target.value,
                      })
                    }
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  Lokasi
                </label>
                <input
                  type="text"
                  className="input-lte"
                  placeholder="Contoh: Gedung A - Lantai 2"
                  value={facilityForm.location}
                  onChange={(e) =>
                    setFacilityForm({ ...facilityForm, location: e.target.value })
                  }
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    Jumlah / Stok *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="input-lte"
                    value={facilityForm.quantity}
                    onChange={(e) =>
                      setFacilityForm({
                        ...facilityForm,
                        quantity: e.target.value,
                      })
                    }
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    Kapasitas (Opsional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="input-lte"
                    value={facilityForm.capacity}
                    onChange={(e) =>
                      setFacilityForm({
                        ...facilityForm,
                        capacity: e.target.value,
                      })
                    }
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    Kondisi
                  </label>
                  <select
                    className="input-lte"
                    value={facilityForm.condition_status}
                    onChange={(e) =>
                      setFacilityForm({
                        ...facilityForm,
                        condition_status: e.target.value,
                      })
                    }
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  >
                    <option value="good">Baik (good)</option>
                    <option value="maintenance">Perawatan (maintenance)</option>
                    <option value="damaged">Rusak (damaged)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    Ketersediaan
                  </label>
                  <select
                    className="input-lte"
                    value={facilityForm.availability_status}
                    onChange={(e) =>
                      setFacilityForm({
                        ...facilityForm,
                        availability_status: e.target.value,
                      })
                    }
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  >
                    <option value="available">Tersedia (available)</option>
                    <option value="unavailable">Tidak Tersedia (unavailable)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  Deskripsi
                </label>
                <textarea
                  rows="2"
                  className="input-lte"
                  value={facilityForm.description}
                  onChange={(e) =>
                    setFacilityForm({
                      ...facilityForm,
                      description: e.target.value,
                    })
                  }
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  Foto Fasilitas (JPG / PNG / WEBP, maks. 2MB)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  style={{ color: '#cbd5e1', fontSize: '0.82rem' }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.5rem',
                }}
              >
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    padding: '0.55rem 1rem',
                    backgroundColor: '#334155',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '0.55rem 1rem',
                    backgroundColor: '#4f46e5',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {submitting ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardBlue;
