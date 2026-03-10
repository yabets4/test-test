import React, { useEffect, useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const PageWrapper = ({ children, delay = 200 }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), delay);
    return () => clearTimeout(t);
  }, [delay]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" color="blue" />
      </div>
    );
  }

  return <>{children}</>;
};

export default PageWrapper;
