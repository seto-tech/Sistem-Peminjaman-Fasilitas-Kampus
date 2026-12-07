import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api';

const LoginBlue = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      if (!api.isAuthenticated()) return;
      const res = await api.getMe();
      if (active && res.success) {
        navigate('/admin', { replace: true });
      }
    };
    checkSession();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Mohon isi Email dan Password Admin!');
      return;
    }

    setLoading(true);
    try {
      const result = await api.login(trimmedEmail, password, rememberMe);

      if (!result.ok || !result.success) {
        setErrorMsg(
          result.message || 'Login gagal. Periksa email dan password admin.'
        );
        return;
      }

      navigate('/admin', { replace: true });
    } catch (error) {
      setErrorMsg(error.message || 'Terjadi kesalahan saat login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#1b2537',
      backgroundImage: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, sans-serif',
      padding: '1rem'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '380px',
        padding: '2rem 1.5rem',
        color: '#ffffff',
        textAlign: 'center'
      }}>

        {/* LOGO STMIK BINA PATRIA */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <img
            src="/Logo.bipa.png.jpeg"
            alt="STMIK Bina Patria Logo"
            style={{ height: '65px', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>

        {/* JUDUL */}
        <h1 style={{
          fontSize: '1.8rem',
          fontWeight: '800',
          letterSpacing: '0.5px',
          margin: '0 0 0.25rem 0',
          color: '#ffffff'
        }}>
          ADMIN NUMKAI
        </h1>
        <p style={{
          fontSize: '0.85rem',
          color: '#94a3b8',
          marginTop: 0,
          marginBottom: '2.5rem'
        }}>
          Khusus Administrator Sistem Peminjaman
        </p>

        {/* FORM LOGIN */}
        <form onSubmit={handleLogin}>

          {errorMsg && (
            <div
              role="alert"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '0.65rem 0.9rem',
                borderRadius: '10px',
                fontSize: '0.82rem',
                marginBottom: '1.25rem',
                textAlign: 'left'
              }}
            >
              {errorMsg}
            </div>
          )}

          {/* EMAIL ADMIN */}
          <div style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
            <label
              htmlFor="admin-email"
              style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#cbd5e1',
                marginBottom: '0.4rem',
                letterSpacing: '0.5px'
              }}
            >
              EMAIL ADMIN
            </label>
            <input
              id="admin-email"
              type="email"
              required
              disabled={loading}
              placeholder="adminkampus@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '0.8rem 1rem',
                borderRadius: '9999px',
                border: 'none',
                outline: 'none',
                backgroundColor: '#ffffff',
                fontSize: '0.9rem',
                color: '#1e293b',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* PASSWORD ADMIN */}
          <div style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
            <label
              htmlFor="admin-password"
              style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#cbd5e1',
                marginBottom: '0.4rem',
                letterSpacing: '0.5px'
              }}
            >
              PASSWORD ADMIN
            </label>
            <input
              id="admin-password"
              type="password"
              required
              disabled={loading}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '0.8rem 1rem',
                borderRadius: '9999px',
                border: 'none',
                outline: 'none',
                backgroundColor: '#ffffff',
                fontSize: '0.9rem',
                color: '#1e293b',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* REMEMBER ME & LUPA PASSWORD */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.8rem',
            color: '#cbd5e1',
            marginBottom: '2rem',
            padding: '0 0.25rem'
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                disabled={loading}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ cursor: 'pointer', accentColor: '#4f46e5' }}
              />
              Remember me
            </label>
            <span
              onClick={() => alert('Silakan hubungi Administrator IT Kampus untuk reset password.')}
              style={{ color: '#60a5fa', cursor: 'pointer', textDecoration: 'none' }}
            >
              Lupa Password?
            </span>
          </div>

          {/* TOMBOL LOG IN AS ADMIN */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.85rem',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: loading ? '#6366f1' : '#4f46e5',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '0.95rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
              transition: 'background-color 0.2s'
            }}
          >
            {loading ? 'Memproses...' : 'Log In as Admin'}
          </button>

          <div style={{ marginTop: '1.5rem' }}>
            <Link
              to="/"
              style={{
                color: '#94a3b8',
                fontSize: '0.82rem',
                textDecoration: 'none'
              }}
            >
              ← Kembali ke Halaman Mahasiswa
            </Link>
          </div>

        </form>
      </div>
    </div>
  );
};

export default LoginBlue;
