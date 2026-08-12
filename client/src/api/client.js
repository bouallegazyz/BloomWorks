const BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function getToken() {
  return localStorage.getItem('bloomworks_token') || '';
}

/**
 * Message lisible pour l'utilisateur : le serveur renvoie le detail des
 * erreurs de validation dans `details`, bien plus utile que « Donnees
 * invalides » seul.
 */
export function formatApiError(err, fallback = 'Une erreur est survenue') {
  if (!err) return fallback;
  const details = Array.isArray(err.details) ? err.details.filter(Boolean) : [];
  if (details.length) return `${err.message} : ${details.join(', ')}`;
  return err.message || fallback;
}

async function request(path, { method = 'GET', body, form, allow = [] } = {}) {
  const opts = { method, headers: {} };
  const token = getToken();
  if (token) opts.headers['x-admin-token'] = token;
  opts.headers.Authorization = token ? `Bearer ${token}` : '';
  if (form) {
    opts.body = form;
  } else if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }

  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    credentials: 'include',
  });

  if (!res.ok) {
    let message = `Erreur ${res.status}`;
    let details;
    try {
      const json = await res.json();
      message = json.error || message;
      details = json.details;
    } catch {
      /* ignore */
    }
    if (allow.includes(res.status)) {
      return { _status: res.status, error: message, details };
    }
    throw new ApiError(message, res.status, details);
  }
  if (res.status === 204) return null;
  return res.json();
}

function qs(params) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v !== undefined && v !== null && v !== '') s.set(k, String(v));
  }
  const str = s.toString();
  return str ? `?${str}` : '';
}

export const api = {
  get: (p, params) => request(`${p}${qs(params)}`),
  post: (p, body, opts) => request(p, { method: 'POST', body, ...(opts ?? {}) }),
  put: (p, body, opts) => request(p, { method: 'PUT', body, ...(opts ?? {}) }),
  patch: (p, body, opts) => request(p, { method: 'PATCH', body, ...(opts ?? {}) }),
  del: (p, opts) => request(p, { method: 'DELETE', ...(opts ?? {}) }),
  upload: (p, form, opts) => request(p, { method: 'POST', form, ...(opts ?? {}) }),
  qs,
};