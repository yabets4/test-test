import React, { useState, useEffect } from 'react';
import { Save, MapPin, Clock, ShieldCheck, Info } from 'lucide-react';
import { useAttendanceSettings, useUpdateAttendanceSettings } from '../../hooks/useAttendance';

const AttendanceSettingsPage = () => {
    const { data: initialSettings, isLoading: loading } = useAttendanceSettings();
    const { mutate: updateSettings, isPending: saving } = useUpdateAttendanceSettings();

    const [settings, setSettings] = useState({
        office_lat: '',
        office_lng: '',
        geofence_radius_m: 150,
        work_start_time: '08:00',
        work_end_time: '17:00',
        grace_period_mins: 15,
        dwell_time_mins: 10,
        min_inside_for_break_mins: 180
    });

    useEffect(() => {
        if (initialSettings) {
            setSettings(initialSettings);
        }
    }, [initialSettings]);

    const handleSave = (e) => {
        e.preventDefault();
        updateSettings(settings);
    };

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setSettings({
                    ...settings,
                    office_lat: position.coords.latitude,
                    office_lng: position.coords.longitude
                });
            },
            (err) => {
                alert('Could not get your location. Please enter coordinates manually.');
            }
        );
    };

    if (loading) return <div className="p-8 text-center">Loading settings...</div>;

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <ShieldCheck className="text-blue-600" /> Auto-Attendance Configuration
                </h1>
                <p className="text-gray-600">Define your office location and attendance policies for the automatic GPS tracker.</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                {/* Location Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <MapPin className="text-red-500" /> Office Geofence
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Latitude</label>
                            <input
                                type="number"
                                step="any"
                                value={settings.office_lat}
                                onChange={(e) => setSettings({ ...settings, office_lat: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                placeholder="9.0300"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Longitude</label>
                            <input
                                type="number"
                                step="any"
                                value={settings.office_lng}
                                onChange={(e) => setSettings({ ...settings, office_lng: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                placeholder="38.7400"
                                required
                            />
                        </div>
                        <div className="md:col-span-2">
                            <button
                                type="button"
                                onClick={getCurrentLocation}
                                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                <MapPin className="mr-2 h-4 w-4" /> Use My Current Location
                            </button>
                            <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                                <Info size={12} /> Stand at the center of your office when clicking this button.
                            </p>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Geofence Radius (meters)</label>
                            <input
                                type="number"
                                value={settings.geofence_radius_m}
                                onChange={(e) => setSettings({ ...settings, geofence_radius_m: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                min="50"
                                max="1000"
                            />
                            <p className="mt-1 text-xs text-gray-400">Standard is 150m. Increase if GPS accuracy is poor in your area.</p>
                        </div>
                    </div>
                </div>

                {/* Policy Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Clock className="text-orange-500" /> Work Hours & Policy
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Shift Start Time</label>
                            <input
                                type="time"
                                value={settings.work_start_time}
                                onChange={(e) => setSettings({ ...settings, work_start_time: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Shift End Time</label>
                            <input
                                type="time"
                                value={settings.work_end_time}
                                onChange={(e) => setSettings({ ...settings, work_end_time: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Grace Period (minutes)</label>
                            <input
                                type="number"
                                value={settings.grace_period_mins}
                                onChange={(e) => setSettings({ ...settings, grace_period_mins: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                            />
                            <p className="mt-1 text-xs text-gray-400">Late flag fires after this many minutes.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Dwell Time Gate (minutes)</label>
                            <input
                                type="number"
                                value={settings.dwell_time_mins}
                                onChange={(e) => setSettings({ ...settings, dwell_time_mins: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                            />
                            <p className="mt-1 text-xs text-gray-400">Min time inside before clock-in is confirmed.</p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
                    >
                        {saving ? 'Saving...' : (
                            <>
                                <Save className="mr-2 h-5 w-5" /> Save Configuration
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AttendanceSettingsPage;
