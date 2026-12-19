const API_BASE_URL = '/api';
const CSRF_COOKIE_NAME = 'kubera_csrf';

export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

function getCsrfTokenFromCookie() {
  try {
    const cookies = document.cookie ? document.cookie.split(';') : [];
    for (const raw of cookies) {
      const idx = raw.indexOf('=');
      if (idx === -1) continue;
      const key = raw.slice(0, idx).trim();
      if (key === CSRF_COOKIE_NAME) {
        return decodeURIComponent(raw.slice(idx + 1).trim());
      }
    }
  } catch {
    // Ignore cookie read errors
  }
  return null;
}

async function apiFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };

  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    const csrf = getCsrfTokenFromCookie();
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });
}

async function parseErrorResponse(response, fallbackMessage) {
  let errorMessage = fallbackMessage;
  try {
    const errorJson = await response.json();
    if (errorJson.detail) {
      if (typeof errorJson.detail === 'string') {
        errorMessage = errorJson.detail;
      } else if (Array.isArray(errorJson.detail)) {
        errorMessage = errorJson.detail
          .map((err) => `${err.loc.join('.')}: ${err.msg}`)
          .join(', ');
      }
    }
  } catch {
    errorMessage = `Server error (${response.status}: ${response.statusText})`;
  }
  return new ApiError(response.status, errorMessage);
}

// --- Calculation & Health APIs ---

export async function calculateKubera(data) {
  const response = await apiFetch(`${API_BASE_URL}/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to calculate Kubera metrics');
  }
  return response.json();
}

export async function getHealth() {
  const response = await apiFetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to check server health');
  }
  return response.json();
}

// --- Auth APIs ---

export async function registerUser({ name, email, password, confirmPassword }) {
  const response = await apiFetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, confirmPassword }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Registration failed');
  }
  return response.json();
}

export async function loginUser({ email, password }) {
  const response = await apiFetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Login failed');
  }
  return response.json();
}

export async function logoutUser() {
  const response = await apiFetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Logout failed');
  }
  return response.json();
}

export async function getCurrentUser() {
  const response = await apiFetch(`${API_BASE_URL}/auth/me`);
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Not authenticated');
  }
  return response.json();
}

// --- Saved Reports APIs ---

export async function listSavedReports({ q = '', sort = 'newest' } = {}) {
  const params = new URLSearchParams();
  if (q && q.trim()) {
    params.set('q', q.trim());
  }
  if (sort === 'oldest' || sort === 'newest') {
    params.set('sort', sort);
  }
  const query = params.toString();
  const response = await apiFetch(`${API_BASE_URL}/reports${query ? `?${query}` : ''}`);
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to load saved reports');
  }
  return response.json();
}

export async function saveReport(reportName, snapshot) {
  const response = await apiFetch(`${API_BASE_URL}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reportName, snapshot }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to save calculation report');
  }
  return response.json();
}

export async function getSavedReport(id) {
  const response = await apiFetch(`${API_BASE_URL}/reports/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to open saved report');
  }
  return response.json();
}

export async function renameSavedReport(id, reportName) {
  const response = await apiFetch(`${API_BASE_URL}/reports/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reportName }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to rename saved report');
  }
  return response.json();
}

export async function deleteSavedReport(id) {
  const response = await apiFetch(`${API_BASE_URL}/reports/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to delete saved report');
  }
  return response.json();
}

// --- Admin APIs ---

export async function getAdminOverview() {
  const response = await apiFetch(`${API_BASE_URL}/admin/overview`);
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to load admin overview');
  }
  return response.json();
}

export async function listAdminUsers() {
  const response = await apiFetch(`${API_BASE_URL}/admin/users`);
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to load users');
  }
  return response.json();
}

export async function updateAdminUserStatus(userId, status) {
  const response = await apiFetch(
    `${API_BASE_URL}/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }
  );
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Failed to update user status');
  }
  return response.json();
}
