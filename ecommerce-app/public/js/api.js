// ===== Small fetch wrapper that attaches the auth token automatically =====
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('loam_token');
}

function getUser() {
  const raw = localStorage.getItem('loam_user');
  return raw ? JSON.parse(raw) : null;
}

function setSession(token, user) {
  localStorage.setItem('loam_token', token);
  localStorage.setItem('loam_user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('loam_token');
  localStorage.removeItem('loam_user');
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
