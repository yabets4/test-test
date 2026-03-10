import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BASE_URL } from './api';

export const useDataMigration = () => {
    const queryClient = useQueryClient();

    const backupsQuery = useQuery({
        queryKey: ['systemBackups'],
        queryFn: async () => {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${BASE_URL}/backups`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) throw new Error('Failed to fetch backups');
            return response.json();
        },
    });

    const createBackup = useMutation({
        mutationFn: async () => {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${BASE_URL}/backups`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) throw new Error('Failed to create backup');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['systemBackups']);
        },
    });

    const exportData = useMutation({
        mutationFn: async ({ company_name, format }) => {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${BASE_URL}/export`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ company_name, format }),
            });
            if (!response.ok) throw new Error('Export failed');
            return response.blob();
        },
    });

    const downloadBackup = async (id) => {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${BASE_URL}/backups/${id}/download`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Download failed');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-${id}.sql`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return {
        backups: backupsQuery.data?.data || [],
        isLoading: backupsQuery.isLoading,
        createBackup,
        exportData,
        downloadBackup
    };
};
