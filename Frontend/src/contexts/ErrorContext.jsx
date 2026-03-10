import React, { createContext, useState, useEffect } from 'react';
import Alert from '../components/ui/Alert';
import { useNavigate } from 'react-router-dom';

export const ErrorContext = createContext({ showAlert: () => { } });

export const ErrorProvider = ({ children }) => {
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      const detail = e?.detail || {};
      const { type, message } = detail;
      if (type === 'unauthorized') {
        try {
          localStorage.removeItem('token');
          localStorage.removeItem('session');
        } catch (err) {
          // ignore
        }
        navigate('/login');
      } else if (type === 'forbidden') {
        // Handle Subscription Errors
        const code = detail.code;
        if (['SUBSCRIPTION_EXPIRED', 'SUBSCRIPTION_MISSING', 'TRIAL_INVALID'].includes(code)) {
          // Redirect to renewal page instead of login
          setAlert({
            type: 'error',
            title: 'Subscription Alert',
            message: message || 'Your subscription is expired or invalid. Please renew to continue.',
            autoHide: 6000
          });
          navigate('/settings/subscription');
        } else {
          // General 403 Forbidden
          setAlert({ type: 'error', title: 'Access Denied', message: message || 'You do not have permission to perform this action.' });
        }
      } else if (type === 'server') {
        setAlert({ type: 'error', title: 'Server error', message: message || 'An unexpected server error occurred.' });
      }
    };

    window.addEventListener('api-error', handler);
    return () => window.removeEventListener('api-error', handler);
  }, [navigate]);

  const showAlert = ({ type = 'info', title, message, autoHide = 4000 }) => {
    setAlert({ type, title, message, autoHide });
  };

  return (
    <ErrorContext.Provider value={{ showAlert }}>
      {children}
      {alert && (
        <Alert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          autoHide={alert.autoHide}
          onClose={() => setAlert(null)}
        />
      )}
    </ErrorContext.Provider>
  );
};

export default ErrorProvider;
