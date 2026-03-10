import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, User, Eye, EyeOff } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { API_BASE_PUBLIC } from '../baseApi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // spinner state
  const [gps, setGps] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Change Password State
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  const navigate = useNavigate();

  // GPS helper
  const GEO_TIMEOUT = 15000;

  const getCurrentPosition = (timeout = GEO_TIMEOUT) =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout,
          maximumAge: 0,
        }
      );
    });

  const checkGeolocationPermission = async () => {
    if (!navigator.permissions) return 'unknown';
    try {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      return status.state; // 'granted' | 'denied' | 'prompt'
    } catch (e) {
      return 'unknown';
    }
  };

  // Development fallback: when true, send a fake GPS coordinate so login can proceed
  const USE_FAKE_GPS = import.meta.env.VITE_USE_FAKE_GPS === 'true' || import.meta.env.DEV;
  const FAKE_GPS = { lat: 1.2921, lon: 36.8219 }; // Nairobi coords as a harmless default

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Ensure we have GPS — backend requires email, password and gps
      let payloadGps = gps;

      if (!payloadGps) {
        // Check permission first so we can give a clear message when denied
        const perm = await checkGeolocationPermission();
        if (perm === 'denied') {
          if (!USE_FAKE_GPS) {
            setError('Location permission denied. Please enable location in browser settings and retry.');
            return;
          }
        }

        try {
          setGpsLoading(true);
          const position = await getCurrentPosition();
          payloadGps = {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          };
          setGps(payloadGps);
        } catch (geoErr) {
          console.warn('Geolocation error:', geoErr);
          if (USE_FAKE_GPS) {
            console.warn('Falling back to fake GPS', FAKE_GPS);
            payloadGps = FAKE_GPS;
            setGps(payloadGps);
          } else {
            if (geoErr && geoErr.code === 3) {
              setError('Location request timed out. Please ensure location services are enabled and try again.');
            } else {
              setError('Email, password and GPS required. Please allow location access and retry.');
            }
            return;
          }
        } finally {
          setGpsLoading(false);
        }
      }

      // Send login request (gps is required by server)
      const res = await fetch(`${API_BASE_PUBLIC}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, gps: payloadGps }),
      });

      const data = await res.json().catch(() => ({}));
      console.log(res, data);

      if (!res.ok) {
        // prefer server message when available
        throw new Error(data?.message || res.statusText || 'Login failed.');
      }

      const sessionData = data.data;

      if (sessionData.require_password_change) {
        setShowChangePassword(true);
        setLoading(false);
        return;
      }

      // Store token + session
      localStorage.setItem('session', JSON.stringify(sessionData));
      localStorage.setItem('token', sessionData.token);

      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Password Strength Logic
  const getPasswordStrength = (pass) => {
    let score = 0;
    if (!pass) return { score: 0, label: 'Enter Password', color: 'bg-zinc-200 dark:bg-zinc-700' };

    if (pass.length > 7) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    switch (score) {
      case 0:
      case 1:
        return { score: 1, label: 'Weak', color: 'bg-red-500' };
      case 2:
        return { score: 2, label: 'Fair', color: 'bg-yellow-500' };
      case 3:
        return { score: 3, label: 'Good', color: 'bg-blue-500' };
      case 4:
        return { score: 4, label: 'Strong', color: 'bg-green-500' };
      default:
        return { score: 0, label: 'Weak', color: 'bg-red-500' };
    }
  };

  const strength = getPasswordStrength(newPassword);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match");
      return;
    }

    // Block if Weak (score < 2)
    if (strength.score < 2) {
      setError("Password is too weak. Include numbers, symbols, or mix case.");
      return;
    }

    setChangePasswordLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE_PUBLIC}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, old_password: password, new_password: newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || 'Failed to update password');
      }

      // Success - now proceed to login properly
      // We can either auto-login with new password or ask user to re-login.
      // Auto-proceeding using the ALREADY ACQUIRED token (from the first login step) is tricky because 
      // the first login response gave us a token, BUT we didn't save it yet. 
      // AND we just changed the password, so that old token *might* be valid but let's be clean.
      // Easiest UX: Alert and switch back to login mode

      alert('Password updated successfully. Please login with your new password.');
      setShowChangePassword(false);
      setPassword('');
      setNewPassword('');
      setConfirmNewPassword('');

    } catch (err) {
      setError(err.message);
    } finally {
      setChangePasswordLoading(false);
    }
  };

  if (showChangePassword) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md space-y-6 animate-in zoom-in-95 duration-300">
          <div className="flex flex-col items-center space-y-2">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
              <User size={32} className="text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-center text-slate-900 dark:text-slate-100">
              Security Update Required
            </h1>
            <p className="text-sm text-center text-slate-500 dark:text-slate-400">
              You are using a default password. Please create a new strong password to continue.
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center bg-red-100 dark:bg-red-900/50 p-2 rounded-lg">
              {error}
            </p>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-4">
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-slate-100 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {/* Strength Meter */}
              {newPassword && (
                <div className="space-y-1 px-1">
                  <div className="flex h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${(strength.score / 4) * 100}%` }}
                    ></div>
                  </div>
                  <p className={`text-xs text-right font-medium ${strength.score < 2 ? 'text-red-500' : 'text-green-500'}`}>
                    {strength.label}
                  </p>
                </div>
              )}

              <div className="relative">
                <input
                  type={showConfirmNewPassword ? 'text' : 'password'}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-slate-100 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showConfirmNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={changePasswordLoading || (newPassword && strength.score < 2)}
              className={`w-full flex items-center justify-center bg-blue-500 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-blue-600 transition-colors duration-200 ${(changePasswordLoading || (newPassword && strength.score < 2)) ? 'opacity-50 cursor-not-allowed' : ''
                }`}
            >
              {changePasswordLoading ? <LoadingSpinner size="sm" color="gray" className="border-white border-t-transparent" /> : 'Update Password'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowChangePassword(false);
                setPassword('');
                setError('');
              }}
              className="w-full text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 py-2"
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
      <form
        onSubmit={handleLogin}
        className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md space-y-6 transform transition-all duration-300 hover:scale-[1.01]"
      >
        <div className="flex flex-col items-center space-y-2">
          <LogIn size={48} className="text-blue-500" />
          <h1 className="text-2xl font-bold text-center text-slate-900 dark:text-slate-100">
            Welcome Back!
          </h1>
          <p className="text-sm text-center text-slate-500 dark:text-slate-400">
            Sign in to your ERP account.
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-500 text-center bg-red-100 dark:bg-red-900 p-2 rounded-lg">
            {error}
          </p>
        )}

        {/* GPS status and retry button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            {gps
              ? `Location captured (${gps.lat.toFixed(4)}, ${gps.lon.toFixed(4)})`
              : USE_FAKE_GPS
                ? `No real location — will use dev fallback (${FAKE_GPS.lat.toFixed(4)}, ${FAKE_GPS.lon.toFixed(4)})`
                : 'Location required for login.'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                setError('');
                // Quick permission check for clearer guidance
                const perm = await checkGeolocationPermission();
                if (perm === 'denied' && !USE_FAKE_GPS) {
                  setError('Location permission denied. Please enable location in browser settings and retry.');
                  return;
                }

                setGpsLoading(true);
                try {
                  const position = await getCurrentPosition();
                  setGps({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                  });
                } catch (err) {
                  console.warn('GPS retry failed', err);
                  if (err && err.code === 3) {
                    setError('Location request timed out. Try again or check device settings.');
                  } else if (USE_FAKE_GPS) {
                    setGps(FAKE_GPS);
                    setError('Using fallback dev GPS coordinates.');
                  } else {
                    setError('Unable to get location. Please enable location services and retry.');
                  }
                } finally {
                  setGpsLoading(false);
                }
              }}
              className="text-xs bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-lg hover:bg-slate-200"
              disabled={gpsLoading}
            >
              {gpsLoading ? 'Getting...' : 'Retry location'}
            </button>

            <button
              type="button"
              onClick={() => {
                setGps(FAKE_GPS);
                setError('Using fallback dev GPS coordinates.');
              }}
              className="text-xs bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-lg hover:bg-slate-200"
            >
              Use fake GPS
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <User
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full p-3 pl-10 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-slate-100"
              required
            />
          </div>
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full p-3 pl-10 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-slate-100"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full flex items-center justify-center bg-blue-500 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-blue-600 transition-colors duration-200 ${loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
        >
          {loading ? <LoadingSpinner size="sm" color="gray" className="border-white border-t-transparent" /> : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default Login;
