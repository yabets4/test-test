import { useState, useEffect } from 'react';
import { fetchStoreConfig } from '../services/storeService';

export const useStoreConfig = () => {
    const [config, setConfig] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadConfig = async () => {
            try {
                // For now, using a hardcoded companyId or fetching from window/env
                const data = await fetchStoreConfig('comp-002');
                setConfig(data);

                // Apply theme colors globally if available
                if (data.theme_config) {
                    const theme = typeof data.theme_config === 'string'
                        ? JSON.parse(data.theme_config)
                        : data.theme_config;

                    document.documentElement.style.setProperty('--primary-color', theme.primary_color || '#4F46E5');
                    document.documentElement.style.setProperty('--secondary-color', theme.secondary_color || '#9333EA');
                }
            } catch (err) {
                console.error('Failed to load store config:', err);
                setError(err);
            } finally {
                setIsLoading(false);
            }
        };

        loadConfig();
    }, []);

    return { config, isLoading, error };
};
