// API base URL — set VITE_API_BASE_URL in your .env file for production
// In dev, leave empty to use Vite's built-in proxy (see vite.config.js)
const BASE = import.meta.env.VITE_API_BASE_URL || '';
const BASE_URL = `${BASE}/api/v1/tenant/sa`;

export { BASE_URL, BASE };
export default BASE_URL;
