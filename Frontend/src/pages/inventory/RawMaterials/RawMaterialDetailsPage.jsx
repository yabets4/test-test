// pages/InventoryManagement/RawMaterialDetailsPage.jsx

import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    AlertTriangle,
    Package,
    Zap,
    Truck,
    Move,
    Edit,
    Activity,
    Database,
    Box
} from 'lucide-react';

import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

import RawMaterialDetailsHeader from './Details/RawMaterialDetailsHeader';
import RawMaterialCoreInfo from './Details/RawMaterialCoreInfo';
import RawMaterialAdditionalInfo from './Details/RawMaterialAdditionalInfo';
import RawMaterialMovements from './Details/RawMaterialMovements.jsx';
import RawMaterialBatches from './Details/RawMaterialBatches.jsx';

import { useRawMaterial, useRawMaterialLocations } from '../hooks/useRawMaterials';

const RawMaterialDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: rawMaterialData, isLoading: isLoadingRM, isError: isErrorRM, error: errorRM } = useRawMaterial(id);
    const { data: locationsData, isLoading: isLoadingLocations, isError: isErrorLocations } = useRawMaterialLocations();

    const rawMaterial = rawMaterialData?.data;

    const locations = locationsData?.data?.locations || [];
    const categories = locationsData?.data?.categories || [];
    const suppliers = locationsData?.data?.suppliers || [];
    const uoms = locationsData?.data?.uoms || [];

    if (isLoadingRM || isLoadingLocations) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
                <div className="relative mb-6">
                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Database className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Accessing Material Archive...</p>
            </div>
        );
    }

    if (isErrorRM || isErrorLocations) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-12 bg-rose-500/5 backdrop-blur-3xl rounded-[3rem] border border-rose-500/10 text-center max-w-lg shadow-2xl"
                >
                    <AlertTriangle className="w-20 h-20 text-rose-500 mx-auto mb-6 opacity-50" />
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Registry Breach</h2>
                    <p className="text-sm font-bold text-slate-500 italic mb-8">{errorRM?.message || "Failed to retrieve material coordinates."}</p>
                    <Link to="/inventory/raw-materials" className="w-full">
                        <Button variant="primary" className="w-full px-8 py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs italic tracking-widest shadow-xl">
                            <ArrowLeft size={18} className="mr-2" /> Return to Terminal
                        </Button>
                    </Link>
                </motion.div>
            </div>
        );
    }

    if (!rawMaterial) return null;

    const getLocationName = (id) => locations.find((loc) => loc.location_id === id)?.name || id;
    const getCategoryName = (id) => categories.find((cat) => cat.category_id === id)?.name || id;
    const getSupplierName = (id) => suppliers.find((sup) => sup.supplier_id === id)?.name || id;
    const getUomName = (id) => {
        if (!id) return id;
        const found = uoms.find(u => u.uom_id === id || u.id === id || u.name === id);
        return found?.name || id;
    };

    const displayRawMaterial = {
        ...rawMaterial,
        location_name: getLocationName(rawMaterial.location_id),
        category_name: getCategoryName(rawMaterial.category_id),
        supplier_name: getSupplierName(rawMaterial.supplier_id),
        uom_name: getUomName(rawMaterial.uom_id || rawMaterial.uom || rawMaterial.uomId),
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
            {/* Background Orbs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
            </div>

            <div className="relative z-10 max-w-[1400px] mx-auto space-y-12">
                {/* Header Section */}
                <RawMaterialDetailsHeader rawMaterial={displayRawMaterial} />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
                    {/* Core & Additional Info - Left Column (66%) */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="xl:col-span-2 space-y-8"
                    >
                        <Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none" />

                            <div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
                                <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg ring-4 ring-blue-600/10">
                                    <Zap size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Technical Spec</h2>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Structural Properties & Sourcing</p>
                                </div>
                            </div>

                            <RawMaterialCoreInfo rawMaterial={displayRawMaterial} />
                        </Card>

                        <Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden">
                            <div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
                                <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg ring-4 ring-indigo-600/10">
                                    <Truck size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Extended Metrics</h2>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Logistics & Regulatory Compliance</p>
                                </div>
                            </div>

                            <RawMaterialAdditionalInfo rawMaterial={displayRawMaterial} />
                        </Card>

                        {displayRawMaterial.variants && displayRawMaterial.variants.length > 0 && (
                            <Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden">
                                <div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
                                    <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-lg ring-4 ring-amber-500/10">
                                        <Box size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Product Variants</h2>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">SKU Property Definitions</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {displayRawMaterial.variants.map((v) => (
                                        <div key={v.variant_id} className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                                            <h4 className="font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4 flex items-center justify-between">
                                                {v.name}
                                                <span className="text-[10px] text-slate-400">#{v.variant_id}</span>
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                {v.thickness && (
                                                    <div>
                                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">Thickness</p>
                                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{v.thickness}mm</p>
                                                    </div>
                                                )}
                                                {v.grade && (
                                                    <div>
                                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">Grade</p>
                                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{v.grade}</p>
                                                    </div>
                                                )}
                                                {v.color && (
                                                    <div>
                                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">Color</p>
                                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{v.color}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </motion.div>

                    {/* Movement History - Right Column (33%) */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="xl:col-span-1 space-y-8"
                    >
                        {/* Batches Section */}
                        <Card className="p-10 bg-slate-950 dark:bg-slate-900/50 backdrop-blur-3xl rounded-[3rem] border border-white/10 shadow-2xl text-white">
                            <div className="flex items-center gap-4 mb-10 border-b border-white/10 pb-6">
                                <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg ring-4 ring-emerald-500/20">
                                    <Box size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-white uppercase italic tracking-widest leading-none mb-1">Active Batches</h2>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Live Inventory Lots</p>
                                </div>
                            </div>
                            <RawMaterialBatches batches={displayRawMaterial.batches || []} />
                        </Card>

                        {/* Movement History */}
                        <Card className="p-10 bg-slate-950 dark:bg-slate-900 backdrop-blur-3xl rounded-[3rem] border border-white/10 shadow-2xl text-white">
                            <div className="flex items-center gap-4 mb-10 border-b border-white/10 pb-6">
                                <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg ring-4 ring-blue-500/20">
                                    <Activity size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-white uppercase italic tracking-widest leading-none mb-1">Flux Record</h2>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Temporal Movement Trace</p>
                                </div>
                            </div>
                            <RawMaterialMovements rawMaterialId={id} movements={displayRawMaterial.movements || []} />
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default RawMaterialDetailsPage;