import { useState } from 'react';
import { BASE } from './api';

export const useAdminAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [admin, setAdmin] = useState(null);

  const login = async ({ email, password }) => {
    setLoading(true);
    setError(null);

    try {
      // Get user GPS

      // Use real GPS or fallback in dev
      const gps = await new Promise((resolve) => {
        if (navigator.geolocation && (import.meta.env.VITE_USE_FAKE_GPS !== 'true')) {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve({ lat: 1.2921, lon: 36.8219 }), // fallback if denied
            { timeout: 5000 }
          );
        } else {
          resolve({ lat: 1.2921, lon: 36.8219 }); // default fallback
        }
      });
      console.log('Sending login payload:', { email, password, gps });


      const res = await fetch(`${BASE}/api/v1/public/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, gps }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || 'Login failed');

      // Store admin info and token
      setAdmin(data.data);
      localStorage.setItem('adminToken', data.data.token);
      localStorage.setItem('adminPermissions', JSON.stringify(data.data.permissions || []));
      localStorage.setItem('adminRoles', JSON.stringify(data.data.roles || []));

      return data.data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAdmin(null);
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminPermissions');
    localStorage.removeItem('adminRoles');
  };

  const hasPermission = (permission) => {
    const perms = JSON.parse(localStorage.getItem('adminPermissions') || '[]');
    const roles = JSON.parse(localStorage.getItem('adminRoles') || '[]');
    if (roles.includes('super_admin')) return true;

    if (Array.isArray(permission)) {
      return permission.some(p => perms.includes(p));
    }
    return perms.includes(permission);
  };

  return { login, logout, admin, hasPermission, loading, error };
};
