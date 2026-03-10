import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Edit2, Check, X, Phone, Clock, Home, ArrowLeft } from 'lucide-react';
import { useLocations, useCreateLocation } from '../hooks/useLocations';
import { motion, AnimatePresence } from 'framer-motion';

const LocationsSettings = () => {
    // Get companyId from auth
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    const companyId = session.company_id || session.companyID || session.user?.company_id;

    const { data, isLoading } = useLocations(companyId);
    const locations = Array.isArray(data) ? data : data?.data || [];
    const createMutation = useCreateLocation();

    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        contact: '',
        operational_hours: ''
    });

    const resetForm = () => {
        setFormData({ name: '', address: '', contact: '', operational_hours: '' });
        setIsAdding(false);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createMutation.mutateAsync({ companyId, data: formData });
            alert('Location created successfully');
            resetForm();
        } catch (err) {
            alert(err.message || 'Failed to create location');
        }
    };

    return (
        <div className="space-y-6">
            {!companyId && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500 text-xs font-black uppercase tracking-widest italic animate-pulse">
                    ⚠ SECURITY ALERT: Tenant Context Misconfigured. Access Restricted.
                </div>
            )}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Operational Locations
                    </h2>
                    <p className="text-gray-500 text-sm italic font-medium">
                        Manage your branches, warehouses, and office locations
                    </p>
                </div>
                {!isAdding && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsAdding(true)}
                        className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center gap-2 hover:shadow-indigo-500/20 active:scale-95 transition-all"
                    >
                        <Plus size={18} /> New Location
                    </motion.button>
                )}
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="backdrop-blur-xl bg-white/40 dark:bg-gray-900/40 p-8 rounded-3xl border border-white/20 dark:border-gray-800 shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4">
                            <button onClick={resetForm} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest italic mb-2 ml-1">
                                        Location Name
                                    </label>
                                    <div className="relative group">
                                        <Home size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-white/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400"
                                            placeholder="e.g. Main Warehouse"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest italic mb-2 ml-1">
                                        Physical Address
                                    </label>
                                    <div className="relative group">
                                        <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-white/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400"
                                            placeholder="123 Industrial Way"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest italic mb-2 ml-1">
                                        Primary Contact
                                    </label>
                                    <div className="relative group">
                                        <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            value={formData.contact}
                                            onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-white/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400"
                                            placeholder="+234..."
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest italic mb-2 ml-1">
                                        Operational Hours
                                    </label>
                                    <div className="relative group">
                                        <Clock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            value={formData.operational_hours}
                                            onChange={(e) => setFormData({ ...formData, operational_hours: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-white/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400"
                                            placeholder="Mon-Fri, 9am - 5pm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-2 flex justify-end pt-4">
                                <button
                                    type="submit"
                                    disabled={createMutation.isPending || !companyId}
                                    className="px-12 py-4 bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
                                >
                                    {createMutation.isPending ? 'Establishing...' : 'Confirm Location'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {locations.map((loc) => (
                        <motion.div
                            layout
                            key={loc.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ y: -5 }}
                            className="group relative p-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-gray-800 shadow-xl hover:shadow-indigo-500/10 transition-all"
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-4 bg-gradient-to-br from-indigo-50 to-white dark:from-gray-800 dark:to-gray-950 rounded-2xl text-indigo-500 group-hover:scale-110 transition-transform shadow-sm">
                                    <MapPin size={24} />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter">
                                    {loc.name}
                                </h3>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-1 text-gray-400 group-hover:text-indigo-500 transition-colors">
                                        <Home size={14} />
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                                        {loc.address || 'No address provided'}
                                    </p>
                                </div>
                                {loc.contact && (
                                    <div className="flex items-start gap-3">
                                        <div className="p-1 text-gray-400 group-hover:text-indigo-500 transition-colors">
                                            <Phone size={14} />
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                                            {loc.contact}
                                        </p>
                                    </div>
                                )}
                                {loc.operational_hours && (
                                    <div className="flex items-start gap-3">
                                        <div className="p-1 text-gray-400 group-hover:text-indigo-500 transition-colors">
                                            <Clock size={14} />
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium italic">
                                            {loc.operational_hours}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {locations.length === 0 && !isLoading && !isAdding && (
                    <div className="col-span-full py-20 bg-gray-50/50 dark:bg-gray-900/50 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center">
                        <div className="p-6 bg-gray-100 dark:bg-gray-800 rounded-full mb-4 text-gray-400">
                            <MapPin size={48} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-300 uppercase italic tracking-tighter">No Locations Recorded</h2>
                        <p className="text-gray-400 text-sm italic font-medium mt-2">Start by establishing your first physical operation site.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LocationsSettings;
