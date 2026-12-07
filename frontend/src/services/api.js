const rawApiUrl = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const ADMIN_TOKEN_KEY = 'skenetic_admin_token';
const CUSTOMER_TOKEN_KEY = 'skenetic_customer_token';

export function isAdminPath(pathname = window.location.pathname) {
  return pathname.startsWith('/admin');
}

export function getAuthToken(scope) {
  const useAdmin = scope ? scope === 'admin' : isAdminPath();
  return localStorage.getItem(useAdmin ? ADMIN_TOKEN_KEY : CUSTOMER_TOKEN_KEY);
}

export function setAuthToken(token, scope) {
  const useAdmin = scope ? scope === 'admin' : isAdminPath();
  const key = useAdmin ? ADMIN_TOKEN_KEY : CUSTOMER_TOKEN_KEY;
  if (token) {
    localStorage.setItem(key, token);
  } else {
    localStorage.removeItem(key);
  }
}

export async function apiRequest(path, options = {}) {
  const scope = path.startsWith('/admin') ? 'admin' : options.scope;
  const token = getAuthToken(scope);
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    error.errors = data.errors || [];
    throw error;
  }

  return data;
}
