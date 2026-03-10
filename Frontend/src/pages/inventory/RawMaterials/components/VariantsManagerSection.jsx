import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit2, Check, X, Palette, Layers, Box, Info } from 'lucide-react';
import { useAddVariant, useUpdateVariant, useDeleteVariant } from '../../hooks/useRawMaterials';
// removed react-hot-toast

const VariantsManagerSection = ({ rawMaterialId, variants = [] }) => {
    const addVariant = useAddVariant();
    const updateVariant = useUpdateVariant();
    const deleteVariant = useDeleteVariant();

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        thickness: '',
        grade: '',
        color: '',
        notes: ''
    });

    const resetForm = () => {
        setFormData({ name: '', thickness: '', grade: '', color: '', notes: '' });
        setIsAdding(false);
        setEditingId(null);
    };

    const handleAdd = async () => {
        try {
            await addVariant.mutateAsync({ id: rawMaterialId, data: formData });
            alert('Variant added');
            resetForm();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleUpdate = async (variantId) => {
        try {
            await updateVariant.mutateAsync({ variantId, rawMaterialId, data: formData });
            alert('Variant updated');
            resetForm();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDelete = async (variantId) => {
        if (!window.confirm('Are you sure you want to delete this variant?')) return;
        try {
            await deleteVariant.mutateAsync({ variantId, rawMaterialId });
            alert('Variant deleted');
        } catch (err) {
            alert(err.message);
        }
    };

    const startEdit = (v) => {
        setFormData({
            name: v.name,
            thickness: v.thickness || '',
            grade: v.grade || '',
            color: v.color || '',
            notes: v.notes || ''
        });
        setEditingId(v.variant_id);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                        Variants Manager
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
                        Define specific SKU properties (Density, Grade, Dimensions)
                    </p>
                </div>
                {!isAdding && !editingId && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsAdding(true)}
                        className="px-4 py-2 bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest italic rounded-xl flex items-center gap-2"
                    >
                        <Plus size={14} /> Add Variant
                    </motion.button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                    {(isAdding || editingId) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border-2 border-dashed border-blue-500/30 space-y-4"
                        >
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block">Variant Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="e.g. 18mm Plywood"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block">Thickness (mm)</label>
                                    <input
                                        type="number"
                                        value={formData.thickness}
                                        onChange={e => setFormData({ ...formData, thickness: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block">Grade / Rating</label>
                                    <input
                                        type="text"
                                        value={formData.grade}
                                        onChange={e => setFormData({ ...formData, grade: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 outline-none"
                                        placeholder="Grade A"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block">Color / Finish</label>
                                    <input
                                        type="text"
                                        value={formData.color}
                                        onChange={e => setFormData({ ...formData, color: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block">Notes</label>
                                    <input
                                        type="text"
                                        value={formData.notes}
                                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <button onClick={resetForm} className="p-3 text-slate-400 hover:text-slate-600 transition-colors">
                                    <X size={20} />
                                </button>
                                <button
                                    onClick={() => editingId ? handleUpdate(editingId) : handleAdd()}
                                    className="px-6 py-2 bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-[10px] font-black uppercase tracking-widest italic rounded-xl shadow-lg"
                                >
                                    {editingId ? 'Update Variant' : 'Save Variant'}
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {variants.map((v) => (
                        <motion.div
                            layout
                            key={v.variant_id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group relative p-6 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-xl hover:shadow-2xl transition-all"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl text-blue-500">
                                        <Box size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                                            {v.name}
                                        </h4>
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">
                                            ID: {v.variant_id}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => startEdit(v)} className="p-2 text-slate-400 hover:text-blue-500 transition-colors">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(v.variant_id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                {v.thickness && (
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
                                            <Layers size={8} /> Thickness
                                        </div>
                                        <div className="text-xs font-bold text-slate-900 dark:text-white">{v.thickness}mm</div>
                                    </div>
                                )}
                                {v.grade && (
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
                                            <Check size={8} /> Grade
                                        </div>
                                        <div className="text-xs font-bold text-slate-900 dark:text-white">{v.grade}</div>
                                    </div>
                                )}
                                {v.color && (
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
                                            <Palette size={8} /> Color
                                        </div>
                                        <div className="text-xs font-bold text-slate-900 dark:text-white">{v.color}</div>
                                    </div>
                                )}
                            </div>

                            {v.notes && (
                                <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-700/50 flex items-start gap-2">
                                    <Info size={12} className="text-slate-300 mt-0.5" />
                                    <p className="text-[10px] text-slate-500 font-medium italic">{v.notes}</p>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default VariantsManagerSection;
