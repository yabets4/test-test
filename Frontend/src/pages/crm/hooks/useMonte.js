import { useState, useCallback } from 'react';
import forecastService from '../../../services/forecastService';

export default function useMonte() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runForecast = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const res = await forecastService.run(params);
      setData(res);
      setLoading(false);
      return res;
    } catch (err) {
      setError(err);
      setLoading(false);
      throw err;
    }
  }, []);

  return { runForecast, data, loading, error };
}
