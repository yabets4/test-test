// pages/InventoryManagement/RawMaterialListPage.jsx

import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/input";
import Table from "../../../components/ui/Table";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import {
    Search, Eye, Edit, Trash2, PlusCircle, ArrowLeft, Package,
    AlertCircle, MapPin, Tag, Box, DollarSign, Activity, Calendar,
    Database, Layers, BarChart3, Filter
} from "lucide-react";

import { useRawMaterialsList, useDeleteRawMaterial } from "../hooks/useRawMaterials";

// --- Utility Functions ---
const formatCurrency = (value) => {
    const numericPrice = parseFloat(value);
    return isNaN(numericPrice) ? 'N/A' : `ETB ${numericPrice.toFixed(2)}`;
};

const formatDate = (val) => {
    if (!val) return 'PERPETUAL';
    try {
        const d = new Date(val);
        return isNaN(d) ? String(val) : d.toISOString().slice(0, 10);
    } catch (err) {
        return String(val);
    }
};

// --- Mobile Card Component ---
const RawMaterialCard = ({ material, handleDelete }) => {
    const navigate = useNavigate();
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 shadow-xl group relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex justify-between items-start mb-6">
                <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Material ID: {material.raw_material_id}</p>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none group-hover:text-blue-500 transition-colors">
                        {material.name}
                    </h3>
                </div>
                <div className="p-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-xl flex flex-col items-center justify-center min-w-[80px]">
                    <span className={`text-xl font-black italic leading-none ${material.free_stock <= material.reorder_point ? 'text-rose-500' : ''}`}>{material.free_stock}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest opacity-60">Available</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <Tag className="w-4 h-4 text-indigo-500" />
                        <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic leading-none mb-1">Category</p>
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 italic">{material.category_id || 'N/A'}</p>
                        </div>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <DollarSign className="w-4 h-4 text-emerald-500" />
                        <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic leading-none mb-1">Avg Valuation</p>
                            <p className="text-xs font-black text-emerald-600 italic font-mono">{formatCurrency(material.avg_cost)}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-slate-700/50">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/inventory/raw-materials/${material.raw_material_id}`)}
                    className="flex-1 px-4 py-3 bg-white/60 dark:bg-slate-900/60 text-slate-900 dark:text-white text-[10px] font-black uppercase tracking-widest italic rounded-xl border border-white dark:border-slate-700 shadow-lg flex items-center justify-center gap-2"
                >
                    <Eye size={14} className="text-blue-500" /> Inspect
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/inventory/raw-materials/${material.raw_material_id}/edit`)}
                    className="flex-1 px-4 py-3 bg-white/60 dark:bg-slate-900/60 text-slate-900 dark:text-white text-[10px] font-black uppercase tracking-widest italic rounded-xl border border-white dark:border-slate-700 shadow-lg flex items-center justify-center gap-2"
                >
                    <Edit size={14} className="text-indigo-500" /> Reconfig
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDelete(material.raw_material_id)}
                    className="px-4 py-3 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all shadow-lg"
                >
                    <Trash2 size={16} />
                </motion.button>
            </div>
        </motion.div>
    );
};

// --- Main Component ---
const RawMaterialListPage = () => {
    const navigate = useNavigate();
    const { data, isLoading, isError, refetch, error } = useRawMaterialsList();
    const deleteMutation = useDeleteRawMaterial();
    const [searchTerm, setSearchTerm] = useState("");

    const rawMaterialsArray = useMemo(() => Array.isArray(data) ? data : data?.data || [], [data]);

    const filteredRawMaterials = useMemo(() => rawMaterialsArray.filter((material) =>
        (material.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (material.raw_material_id || '').toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        (material.category_id || '').toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        (material.location_id || '').toString().toLowerCase().includes(searchTerm.toLowerCase())
    ), [rawMaterialsArray, searchTerm]);

    const handleDelete = async (id) => {
        const materialToDelete = rawMaterialsArray.find(m => m.raw_material_id === id);
        if (!materialToDelete) return;
        if (!window.confirm(`Are you sure you want to scrub raw material: ${materialToDelete.name} (${id})? This deletion is permanent.`)) return;

        try {
            await deleteMutation.mutateAsync(id);
            refetch();
        } catch (err) {
            console.error("Scrub failed:", err);
            alert("Scrub protocol failed. Check network availability.");
        }
    };

    const tableColumns = useMemo(() => [
        {
            header: "Designation",
            accessor: "name",
            sortable: true,
            render: (row) => (
                <div className="flex items-center gap-4 py-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                        <Box size={20} className="italic" />
                    </div>
                    <div>
                        <span className="block text-sm font-black text-slate-950 dark:text-white uppercase italic tracking-tighter leading-none mb-1 group-hover:text-blue-500 transition-colors">
                            {row.name}
                        </span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">REF: #{row.raw_material_id}</span>
                    </div>
                </div>
            )
        },
        {
            header: "Category Class",
            accessor: "category_id",
            className: 'hidden sm:table-cell',
            render: (row) => (
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest italic border border-slate-200 dark:border-slate-700">
                    {row.category_id || 'GENERAL'}
                </span>
            )
        },
        {
            header: "Current Units",
            accessor: "current_stock",
            sortable: true,
            render: (row) => (
                <div className="flex flex-col">
                    <span className="text-lg font-black text-slate-900 dark:text-white italic leading-none">{row.current_stock}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 italic">Total {row.uom}</span>
                </div>
            )
        },
        {
            header: "Free Stock",
            accessor: "free_stock",
            sortable: true,
            render: (row) => (
                <div className="flex flex-col">
                    <span className={`text-lg font-black italic leading-none ${row.free_stock <= row.reorder_point ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {row.free_stock}
                    </span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 italic">Available</span>
                </div>
            )
        },
        {
            header: "Avg Valuation",
            accessor: "avg_cost",
            sortable: true,
            render: (row) => <span className="font-mono text-sm font-black text-blue-600 italic tracking-tighter">{formatCurrency(row.avg_cost)}</span>,
            className: 'hidden lg:table-cell'
        },
        {
            header: "Reorder Lvl",
            accessor: "reorder_point",
            className: 'hidden md:table-cell',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <AlertCircle size={14} className={row.free_stock <= row.reorder_point ? "text-rose-500" : "text-slate-300"} />
                    <span className="text-xs font-bold text-slate-500 uppercase italic">{row.reorder_point || 0}</span>
                </div>
            )
        },
        {
            header: "Protocol Actions",
            accessor: "actions",
            className: 'w-32',
            render: (row) => (
                <div className="flex space-x-2 justify-end">
                    <motion.button
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate(`/inventory/raw-materials/${row.raw_material_id}`)}
                        className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-blue-500 shadow-lg"
                    >
                        <Eye size={16} />
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate(`/inventory/raw-materials/${row.raw_material_id}/edit`)}
                        className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-indigo-500 shadow-lg"
                    >
                        <Edit size={16} />
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(row.raw_material_id)}
                        className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-500 shadow-lg hover:bg-rose-500 hover:text-white transition-all"
                    >
                        <Trash2 size={16} />
                    </motion.button>
                </div>
            ),
        },
    ], [navigate, handleDelete]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
                <div className="relative mb-6">
                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Database className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Decoding Material Matrix...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-12 bg-rose-500/5 backdrop-blur-3xl rounded-[3rem] border border-rose-500/10 text-center max-w-lg shadow-2xl"
                >
                    <AlertCircle className="w-20 h-20 text-rose-500 mx-auto mb-6 opacity-50" />
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Signal Severed</h2>
                    <p className="text-sm font-bold text-slate-500 italic mb-8">{error?.message || "Registry access denied."}</p>
                    <Button onClick={refetch} variant="primary" className="w-full px-8 py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs italic tracking-widest shadow-xl">
                        <Activity size={18} className="mr-2" /> Re-establish Link
                    </Button>
                </motion.div>
            </div>
        );
    }

    const totalValuation = rawMaterialsArray.reduce((acc, curr) => acc + (parseFloat(curr.avg_cost || 0) * parseFloat(curr.current_stock || 0)), 0);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full animate-pulse" />
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto">
                {/* Header Section */}
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                                <Package className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                                Material <span className="text-blue-600 dark:text-blue-400">Registry</span>
                            </h1>
                        </div>
                        <div className="flex flex-wrap gap-6 pl-1">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2">
                                <Layers size={14} className="text-blue-500" /> Elements: <span className="text-slate-900 dark:text-white">{rawMaterialsArray.length}</span>
                            </p>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 border-l border-slate-300 dark:border-slate-700 pl-6">
                                <BarChart3 size={14} className="text-emerald-500" /> Valuation: <span className="text-emerald-600 font-mono tracking-tighter">{formatCurrency(totalValuation)}</span>
                            </p>
                        </div>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                        <Link to="/inventory/raw-materials/new" className="flex-1 sm:flex-initial">
                            <motion.button
                                whileHover={{ scale: 1.05, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                                className="w-full px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group"
                            >
                                <PlusCircle size={20} className="group-hover:rotate-90 transition-all" /> New Component
                            </motion.button>
                        </Link>
                        <Link to="/dashboard">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
                            >
                                <ArrowLeft size={18} /> Terminal Exit
                            </motion.button>
                        </Link>
                    </div>
                </header>

                {/* Search Matrix */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl mb-12"
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-2 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-xl shadow-lg">
                            <Filter size={18} />
                        </div>
                        <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-widest">Query Parameters</h2>
                    </div>
                    <div className="relative group/input">
                        <Input
                            type="text"
                            placeholder="Query by Subject ID, Designation, Category, or Spatial Hub..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-16 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-sm pl-16 uppercase tracking-tight focus:ring-4 ring-blue-500/10"
                        />
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-blue-500 transition-colors" size={24} />
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-20 hidden sm:block">
                            <span className="text-[10px] font-black uppercase tracking-widest italic">Live Matrix Search</span>
                        </div>
                    </div>
                </motion.div>

                {/* Data Matrix */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl"
                >
                    <div className="flex items-center gap-4 mb-10">
                        <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg ring-4 ring-blue-600/10">
                            <Activity size={20} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Stock Stream Matrix</h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Real-time Inventory Balance</p>
                        </div>
                    </div>

                    {/* Desktop View */}
                    <div className="hidden sm:block overflow-x-auto">
                        {filteredRawMaterials.length > 0 ? (
                            <Table columns={tableColumns} data={filteredRawMaterials} className="w-full" />
                        ) : (
                            <div className="text-center py-32 flex flex-col items-center gap-8">
                                <div className="p-10 bg-slate-100 dark:bg-slate-900/50 rounded-[3rem] text-slate-300 dark:text-slate-700">
                                    <Box size={80} className="animate-pulse" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-2">Null Stream</h3>
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] italic">No material traces match the current query</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Mobile View */}
                    <div className="sm:hidden space-y-6">
                        {filteredRawMaterials.length > 0 ? (
                            filteredRawMaterials.map(material => (
                                <RawMaterialCard
                                    key={material.raw_material_id}
                                    material={material}
                                    handleDelete={handleDelete}
                                />
                            ))
                        ) : (
                            <div className="text-center py-20 flex flex-col items-center gap-6">
                                <Box size={64} className="text-slate-200 dark:text-slate-800 animate-pulse" />
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">Zero Traces Detected</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default RawMaterialListPage;