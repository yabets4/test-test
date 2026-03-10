// API base URL — set VITE_API_BASE_URL in your .env file
// (see .env.example for reference)
const Base = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}/api/v1`;

export const API_BASE = `${Base}/tenant`;
export const API_BASE_PUBLIC = `${Base}/public`;
// Host root (used to build absolute URLs for uploaded files)
export const API_HOST = Base.replace(/\/api$/, '').replace(/\/api\/$/, '') || Base.replace('/api', '');

export const getAuthHeaders = (isFormData = false) => {
  const token = localStorage.getItem("token");
  // Keep headers object plain; caller can pass into fetch
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData) headers["Content-Type"] = "application/json";
  return headers;
};

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.map((cb) => cb(token));
  refreshSubscribers = [];
};

/**
 * Attempt to refresh the access token using the refresh token.
 */
async function handleTokenRefresh() {
  const session = JSON.parse(localStorage.getItem('session') || '{}');
  const refreshToken = session.refreshToken;

  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE_PUBLIC}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!res.ok) {
    localStorage.removeItem('token');
    localStorage.removeItem('session');
    throw new Error('Refresh failed');
  }

  const data = await res.json();
  const { accessToken, refreshToken: newRefreshToken, expiresAt } = data.data;

  // Update storage
  localStorage.setItem('token', accessToken);
  localStorage.setItem('session', JSON.stringify({
    ...session,
    token: accessToken,
    refreshToken: newRefreshToken,
    expiresAt,
  }));

  return accessToken;
}

// Generic fetcher that throws on non-OK, handles 204, and auto-refreshes 401s
export const fetcher = async (url, options = {}) => {
  try {
    console.log(`[API REQUEST] ${options.method || 'GET'} ${url}`, { headers: options.headers });
    const res = await fetch(url, options);

    // 401 Unauthorized - Attempt Refresh
    if (res.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/refresh')) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const newToken = await handleTokenRefresh();
          isRefreshing = false;
          onRefreshed(newToken);
        } catch (err) {
          isRefreshing = false;
          window.dispatchEvent(new CustomEvent('api-error', { detail: { type: 'unauthorized', status: 401 } }));
          throw err;
        }
      }

      // Wait for refresh to complete and retry
      const retryToken = await new Promise((resolve) => subscribeTokenRefresh(resolve));
      const retryOptions = {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${retryToken}`,
        },
      };
      return fetcher(url, retryOptions);
    }

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));

      if (res.status === 403) {
        window.dispatchEvent(new CustomEvent('api-error', {
          detail: {
            type: 'forbidden',
            status: 403,
            code: errorData.code,
            message: errorData.message
          }
        }));
      } else if (res.status >= 500) {
        const msg = errorData.message || 'Server error';
        window.dispatchEvent(new CustomEvent('api-error', { detail: { type: 'server', status: res.status, message: msg } }));
      }
      throw new Error(errorData.message || 'Network response was not ok');
    }

    if (res.status === 204) return null;
    if (options.responseType === 'blob') return res.blob();
    return res.json();
  } catch (err) {
    if (err.message !== 'Refresh failed') {
      window.dispatchEvent(new CustomEvent('api-error', { detail: { type: 'server', status: 0, message: err.message || 'Network error' } }));
    }
    throw err;
  }
};
