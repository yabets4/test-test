/**
 * Utility for geocoding addresses using OpenStreetMap's Nominatim API.
 * 
 * IMPORTANT: Nominatim has a usage policy (1 request per second).
 * Since this is triggered by a user button click, it should be fine.
 */

export const geocodeAddress = async (address) => {
    if (!address || String(address).trim() === '') {
        throw new Error('Address is required for geocoding');
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;

    try {
        const response = await fetch(url, {
            headers: {
                'Accept-Language': 'en-US,en;q=0.9',
                // Nominatim policy requires a valid User-Agent
                'User-Agent': 'ERP-System-Geocoding-Utility'
            }
        });

        if (!response.ok) {
            throw new Error(`Geocoding failed: ${response.statusText}`);
        }

        const data = await response.json();

        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon),
                displayName: data[0].display_name
            };
        } else {
            throw new Error('No coordinates found for this address');
        }
    } catch (error) {
        console.error('[Geocoding] Error:', error);
        throw error;
    }
};
