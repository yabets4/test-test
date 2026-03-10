import { useState, useEffect } from 'react';
import { jwtDecode } from "jwt-decode";

const useDecodedToken = () => {
  const [decodedToken, setDecodedToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const decoded = jwtDecode(token);
        setDecodedToken(decoded);
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  return { decodedToken, loading, error };
};

export default useDecodedToken;
