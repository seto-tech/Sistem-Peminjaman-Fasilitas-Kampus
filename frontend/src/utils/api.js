const TOKEN_KEY = 'adminToken';
const ADMIN_DATA_KEY = 'adminData';

export const API_ORIGIN = (
  process.env.REACT_APP_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const AUTH_CONTEXT = {
  getToken: () => {
    try {
      return (
        localStorage.getItem(TOKEN_KEY) ||
        sessionStorage.getItem(TOKEN_KEY) ||
        localStorage.getItem('auth_token') ||
        sessionStorage.getItem('auth_token') ||
        null
      );
    } catch (e) {
      return null;
    }
  },
  setAuth: (token, adminData, rememberMe = true) => {
    try {
      // Clear both storages first to prevent stale tokens from shadowing the new one
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_DATA_KEY);
      sessionStorage.removeItem(ADMIN_DATA_KEY);
      localStorage.removeItem('auth_token');
      sessionStorage.removeItem('auth_token');
      localStorage.removeItem('admin_user');
      sessionStorage.removeItem('admin_user');

      const storage = rememberMe ? localStorage : sessionStorage;
      if (token) {
        storage.setItem(TOKEN_KEY, token);
      }
      if (adminData) {
        storage.setItem(ADMIN_DATA_KEY, JSON.stringify(adminData));
      }
    } catch (e) {}
  },
  getAdminData: () => {
    try {
      const raw =
        localStorage.getItem(ADMIN_DATA_KEY) ||
        sessionStorage.getItem(ADMIN_DATA_KEY) ||
        localStorage.getItem('admin_user') ||
        sessionStorage.getItem('admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },
  isAuthenticated: () => Boolean(AUTH_CONTEXT.getToken()),
  clearAuth: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_DATA_KEY);
      sessionStorage.removeItem(ADMIN_DATA_KEY);
      localStorage.removeItem('auth_token');
      sessionStorage.removeItem('auth_token');
      localStorage.removeItem('admin_user');
      sessionStorage.removeItem('admin_user');
    } catch (e) {}
  },
};

export function resolveImageUrl(imageUrl, fallback = '/Proyektor.jpg') {
  if (!imageUrl) return fallback;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  if (imageUrl.startsWith('/uploads/')) return `${API_ORIGIN}${imageUrl}`;
  if (imageUrl.startsWith('uploads/')) return `${API_ORIGIN}/${imageUrl}`;
  return imageUrl;
}

export function getFacilityImage(facility, fallback = '/Proyektor.jpg') {
  if (!facility) return fallback;
  if (Array.isArray(facility.images) && facility.images.length > 0) {
    const primary =
      facility.images.find((img) => img.is_primary) || facility.images[0];
    if (primary?.image_url) {
      return resolveImageUrl(primary.image_url, fallback);
    }
  }
  if (facility.image_url) return resolveImageUrl(facility.image_url, fallback);
  if (facility.image) return resolveImageUrl(facility.image, fallback);
  return fallback;
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function extractErrorMessage(data, fallbackMessage) {
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.msg || err.message).join(' ');
  }
  return data?.message || data?.error || fallbackMessage;
}

export const api = {
  baseURL: `${API_ORIGIN}/api`,

  isAuthenticated: () => AUTH_CONTEXT.isAuthenticated(),
  getAdminData: () => AUTH_CONTEXT.getAdminData(),
  clearAuth: () => AUTH_CONTEXT.clearAuth(),

  async request(endpoint, options = {}) {
    const token = AUTH_CONTEXT.getToken();
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const normalizedEndpoint = endpoint.startsWith('/')
      ? endpoint
      : `/${endpoint}`;

    try {
      const response = await fetch(`${this.baseURL}${normalizedEndpoint}`, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401 && token && normalizedEndpoint !== '/auth/login') {
        AUTH_CONTEXT.clearAuth();
      }

      return {
        ok: response.ok,
        status: response.status,
        ...data,
        data: data.data,
        errors: data.errors,
        message: response.ok
          ? data.message
          : extractErrorMessage(data, `Request gagal (HTTP ${response.status}).`),
        success: response.ok && (data.success ?? true),
      };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        success: false,
        data: null,
        message: `Tidak dapat terhubung ke server backend (${API_ORIGIN}). Pastikan server backend menyala.`,
      };
    }
  },

  async login(email, password, rememberMe = true) {
    const result = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const token = result.data?.token || result.token;
    const admin = result.data?.admin || result.admin || result.data?.user;

    if (result.ok && result.success && token) {
      AUTH_CONTEXT.setAuth(token, admin, rememberMe);
    }

    return result;
  },

  async getMe() {
    return this.request('/auth/me');
  },

  async getFacilities(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.type) searchParams.set('type', params.type);
    if (params.status) searchParams.set('status', params.status);

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/facilities?${queryString}` : '/facilities';

    const result = await this.request(endpoint);
    return result.ok
      ? result
      : { success: false, status: result.status, data: [], message: result.message };
  },

  async getFacility(id) {
    return this.request(`/facilities/${id}`);
  },

  async getFacilityReservations(facilityId) {
    const result = await this.request(`/facilities/${facilityId}/reservations`);
    return result.ok
      ? result
      : { success: false, status: result.status, data: [], message: result.message };
  },

  async createFacility(data) {
    return this.request('/facilities', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateFacility(id, data) {
    return this.request(`/facilities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deleteFacility(id) {
    return this.request(`/facilities/${id}`, {
      method: 'DELETE',
    });
  },

  async uploadFacilityImage(facilityId, file, isPrimary = true) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('is_primary', String(Boolean(isPrimary)));

    const token = AUTH_CONTEXT.getToken();
    try {
      const response = await fetch(
        `${this.baseURL}/facilities/${facilityId}/images`,
        {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));
      return response.ok
        ? { ok: true, status: response.status, success: true, ...data }
        : {
            ok: false,
            status: response.status,
            success: false,
            message: extractErrorMessage(data, 'Gagal mengunggah gambar.'),
          };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        success: false,
        message: 'Tidak dapat terhubung ke server saat mengunggah gambar.',
      };
    }
  },

  async replaceFacilityImage(facilityId, imageId, file) {
    const formData = new FormData();
    formData.append('image', file);

    const token = AUTH_CONTEXT.getToken();
    try {
      const response = await fetch(
        `${this.baseURL}/facilities/${facilityId}/images/${imageId}`,
        {
          method: 'PATCH',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));
      return response.ok
        ? { ok: true, status: response.status, success: true, ...data }
        : {
            ok: false,
            status: response.status,
            success: false,
            message: extractErrorMessage(data, 'Gagal mengganti gambar.'),
          };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        success: false,
        message: 'Tidak dapat terhubung ke server saat mengganti gambar.',
      };
    }
  },

  async deleteFacilityImage(facilityId, imageId) {
    return this.request(`/facilities/${facilityId}/images/${imageId}`, {
      method: 'DELETE',
    });
  },

  async reserveFacility(data) {
    return this.request('/reservations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getReservationsByNim(nim) {
    const result = await this.request(
      `/reservations/by-nim/${encodeURIComponent(nim.trim())}`
    );
    return result.ok
      ? result
      : { success: false, status: result.status, data: [], message: result.message };
  },

  async cancelReservation(reservationId, nim) {
    return this.request(
      `/reservations/${reservationId}?nim=${encodeURIComponent(nim.trim())}`,
      {
        method: 'DELETE',
      }
    );
  },

  async adminReservationsList() {
    const result = await this.request('/admin/reservations');
    return result.ok
      ? result
      : { success: false, status: result.status, data: [], message: result.message };
  },

  async updateReservationStatus(reservationId, status, adminNotes = '') {
    return this.request(`/admin/reservations/${reservationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_notes: adminNotes }),
    });
  },

  async logout() {
    AUTH_CONTEXT.clearAuth();
  },
};

export default api;
