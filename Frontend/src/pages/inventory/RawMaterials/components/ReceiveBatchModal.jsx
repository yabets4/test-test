import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, PackagePlus, DollarSign, Calendar, MapPin, User, FileText, ChevronDown } from 'lucide-react';
import { useReceiveBatch, useRawMaterialLocations } from "../../hooks/useRawMaterials";
// removed react-hot-toast

const ReceiveBatchModal = ({ isOpen, onClose, rawMaterial }) => {
    const { data: locationsResponse } = useRawMaterialLocations();
    const lookupData = locationsResponse?.data;
    const receiveBatch = useReceiveBatch();

    const [formData, setFormData] = useState({
        quantity: '',
        unit_cost: '',
        received_date: new Date().toISOString().split('T')[0],
        expiry_date: '',
        lot_number: '',
        location_id: '',
        supplier_id: rawMaterial?.supplier_id || '',
        variant_id: '',
        notes: ''
    });

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await receiveBatch.mutateAsync({
                id: rawMaterial.raw_material_id,
                data: formData
            });
            alert('Batch received successfully');
            onClose();
        } catch (err) {
            alert(err.message || 'Failed to receive batch');
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20 dark:border-slate-800"
                >
                    <div className="p-8">
                        <div className="flex justify-between items-center mb-8">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-500">
                                    <PackagePlus size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                                        Receive Stock
                                    </h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">
                                        {rawMaterial.name} • {rawMaterial.raw_material_id}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                            >
                                <X className="text-slate-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Quantity */}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                        Receive Quantity
                                    </label>
                                    <div className="relative group">
                                        <PackagePlus size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                        <input
                                            type="number"
                                            required
                                            value={formData.quantity}
                                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all mb-1"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                {/* Unit Cost */}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                        Unit Cost
                                    </label>
                                    <div className="relative group">
                                        <DollarSign size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                                        <input
                                            type="number"
                                            step="0.01"
                                            required
                                            value={formData.unit_cost}
                                            onChange={(e) => setFormData({ ...formData, unit_cost: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all mb-1"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                {/* Received Date */}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                        Receipt Date
                                    </label>
                                    <div className="relative">
                                        <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="date"
                                            required
                                            value={formData.received_date}
                                            onChange={(e) => setFormData({ ...formData, received_date: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Lot Number */}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                        Lot / Batch Number
                                    </label>
                                    <div className="relative">
                                        <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            value={formData.lot_number}
                                            onChange={(e) => setFormData({ ...formData, lot_number: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                                            placeholder="OPTIONAL"
                                        />
                                    </div>
                                </div>

                                {/* Location */}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                        Storage Location
                                    </label>
                                    <div className="relative">
                                        <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <select
                                            value={formData.location_id}
                                            onChange={(e) => setFormData({ ...formData, location_id: e.target.value })}
                                            className="w-full pl-12 pr-10 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none"
                                        >
                                            <option value="">Select Location</option>
                                            {lookupData?.locations?.map(loc => (
                                                <option key={loc.location_id} value={loc.location_id}>{loc.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Variant */}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                        Material Variant
                                    </label>
                                    <div className="relative">
                                        <PackagePlus size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <select
                                            value={formData.variant_id}
                                            onChange={(e) => setFormData({ ...formData, variant_id: e.target.value })}
                                            className="w-full pl-12 pr-10 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none"
                                        >
                                            <option value="">Base Product</option>
                                            {rawMaterial.variants?.map(v => (
                                                <option key={v.variant_id} value={v.variant_id}>{v.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-2 ml-1">
                                    Notes / Comments
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    rows={2}
                                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                                    placeholder="Enter any additional reception records..."
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={receiveBatch.isLoading}
                                    className="flex-[2] py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                                >
                                    {receiveBatch.isLoading ? 'Processing...' : 'Authorize Stock Entry'}
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ReceiveBatchModal;
