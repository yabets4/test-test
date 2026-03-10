import { useMutation } from '@tanstack/react-query';
import { BASE_URL } from './api';

const API_ROOT = BASE_URL;

export const useCompanyExport = () => {
  // Mutation to export company data
  const exportCompany = useMutation({
    mutationFn: async ({ company_name, format }) => {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_ROOT}/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ company_name, format }),
      });

      if (!res.ok) throw new Error('Failed to export data');

      const blob = await res.blob();
      return blob;
    },
  });

  // Helper to trigger download
  const downloadFile = async ({ company_name, format }) => {
    const blob = await exportCompany.mutateAsync({ company_name, format });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${company_name}_bridge_export.${format}`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 100);
  };

  return { exportCompany, downloadFile };
};
