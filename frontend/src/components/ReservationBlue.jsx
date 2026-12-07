import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import './ReservationBlue.css';

const ReservationBlue = () => {
  const [facilities, setFacilities] = useState([]);
  const [formData, setFormData] = useState({
    facility_id: '',
    quantity: 1,
    borrower_name: '',
    borrower_nim: '',
    borrower_phone: '',
    purpose: '',
    borrow_date: '',
    start_time: '',
    end_time: '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const loadFacilities = async () => {
      const res = await api.getFacilities({ status: 'available' });
      if (res.success && Array.isArray(res.data)) {
        setFacilities(res.data);
      }
    };
    loadFacilities();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    try {
      const startIso = new Date(
        `${formData.borrow_date}T${formData.start_time}`
      ).toISOString();
      const endIso = new Date(
        `${formData.borrow_date}T${formData.end_time}`
      ).toISOString();

      const res = await api.reserveFacility({
        borrower_nim: formData.borrower_nim.trim(),
        borrower_name: formData.borrower_name.trim(),
        borrower_phone: formData.borrower_phone.trim(),
        purpose: formData.purpose.trim(),
        start_time: startIso,
        end_time: endIso,
        items: [
          {
            facility_id: Number(formData.facility_id),
            quantity: Math.max(1, Number(formData.quantity) || 1),
          },
        ],
      });

      if (!res.success) {
        setMessage(res.message || 'Gagal menyimpan data reservasi.');
        setIsError(true);
        return;
      }

      setMessage('Reservasi fasilitas berhasil dikirim!');
      setIsError(false);

      setFormData({
        facility_id: '',
        quantity: 1,
        borrower_name: '',
        borrower_nim: '',
        borrower_phone: '',
        purpose: '',
        borrow_date: '',
        start_time: '',
        end_time: '',
      });
    } catch (error) {
      setMessage('Format tanggal/waktu tidak valid atau gagal terhubung ke server.');
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="blue-app-container">
      <div className="blue-phone-frame">
        <div>
          <h1>Form Reservasi</h1>
          <p className="blue-subtitle">
            Silakan isi formulir peminjaman fasilitas kampus
          </p>
        </div>

        {message && (
          <div className={isError ? 'blue-alert' : 'blue-success'}>
            {message}
          </div>
        )}

        <div className="blue-scrollable">
          <form onSubmit={handleSubmit}>
            <div className="blue-form-group">
              <label>Fasilitas</label>
              <select
                name="facility_id"
                required
                value={formData.facility_id}
                onChange={handleChange}
                className="blue-input"
              >
                <option value="">-- Pilih Fasilitas --</option>
                {facilities.map((f) => (
                  <option key={f.facility_id} value={f.facility_id}>
                    {f.facility_name} (Stok: {f.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="blue-form-group">
              <label>Jumlah</label>
              <input
                type="number"
                name="quantity"
                min="1"
                required
                value={formData.quantity}
                onChange={handleChange}
                className="blue-input"
              />
            </div>

            <div className="blue-form-group">
              <label>Nama Penanggung Jawab</label>
              <input
                type="text"
                name="borrower_name"
                required
                value={formData.borrower_name}
                onChange={handleChange}
                placeholder="Nama Lengkap"
                className="blue-input"
              />
            </div>

            <div className="blue-form-group">
              <label>NIM</label>
              <input
                type="text"
                name="borrower_nim"
                required
                value={formData.borrower_nim}
                onChange={handleChange}
                placeholder="12345678"
                className="blue-input"
              />
            </div>

            <div className="blue-form-group">
              <label>Nomor WhatsApp / HP</label>
              <input
                type="text"
                name="borrower_phone"
                required
                value={formData.borrower_phone}
                onChange={handleChange}
                placeholder="081234567890"
                className="blue-input"
              />
            </div>

            <div className="blue-form-group">
              <label>Tujuan atau keperluan</label>
              <textarea
                name="purpose"
                rows="2"
                required
                value={formData.purpose}
                onChange={handleChange}
                placeholder="Keperluan kegiatan..."
                className="blue-input"
                style={{ resize: 'none' }}
              />
            </div>

            <div className="blue-form-group">
              <label>Tanggal Pinjam</label>
              <input
                type="date"
                name="borrow_date"
                required
                value={formData.borrow_date}
                onChange={handleChange}
                className="blue-input"
              />
            </div>

            <div className="blue-form-group">
              <label>Jam Mulai</label>
              <input
                type="time"
                name="start_time"
                required
                value={formData.start_time}
                onChange={handleChange}
                className="blue-input"
              />
            </div>

            <div className="blue-form-group">
              <label>Jam Selesai</label>
              <input
                type="time"
                name="end_time"
                required
                value={formData.end_time}
                onChange={handleChange}
                className="blue-input"
              />
            </div>

            <button type="submit" disabled={loading} className="blue-btn">
              {loading ? 'Mengirim...' : 'Kirim'}
            </button>
          </form>
        </div>

        <div className="blue-footer-text">
          Sistem informasi peminjaman fasilitas kampus
        </div>
      </div>
    </div>
  );
};

export default ReservationBlue;
