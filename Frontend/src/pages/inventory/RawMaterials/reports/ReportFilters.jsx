// pages/InventoryManagement/reports/ReportFilters.jsx

import React from 'react';
import { motion } from 'framer-motion';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { FileText, Filter, Calendar, Tag, RefreshCcw, Search, Zap, Activity } from 'lucide-react';

const ReportFilters = ({
    reportType,
    setReportType,
    filters,
    setFilters,
    generateReport,
    handleExportCsv,
    rawMaterialOptions,
    categoryOptions,
    movementTypeOptions,
    reportTypeOptions
}) => {
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="space-y-6">
            <div className="space-y-6">
                <div>
                    <Select
                        label="MATRIX PERSPECTIVE (REPORT TYPE)"
                        id="reportType"
                        name="reportType"
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        options={reportTypeOptions}
                        placeholder="SELECT ARCHIVE..."
                        icon={<FileText className="text-blue-500" />}
                        required
                        className="glass-input"
                    />
                </div>

                {reportType !== 'lowStockAlerts' && (
                    <div>
                        <Select
                            label="SUBJECT IDENTIFIER"
                            id="rawMaterialId"
                            name="rawMaterialId"
                            value={filters.rawMaterialId}
                            onChange={handleFilterChange}
                            options={rawMaterialOptions}
                            placeholder="ALL SUBJECTS"
                            icon={<Tag className="text-blue-500" />}
                            className="glass-input"
                        />
                    </div>
                )}

                {reportType === 'stockSummary' && (
                    <div>
                        <Select
                            label="GENETIC CATEGORY"
                            id="category"
                            name="category"
                            value={filters.category}
                            onChange={handleFilterChange}
                            options={categoryOptions}
                            placeholder="ALL CLASSES"
                            icon={<Filter className="text-blue-500" />}
                            className="glass-input"
                        />
                    </div>
                )}

                {reportType === 'movementHistory' && (
                    <>
                        <div>
                            <Select
                                label="FLUX VECTOR TYPE"
                                id="movementType"
                                name="movementType"
                                value={filters.movementType}
                                onChange={handleFilterChange}
                                options={movementTypeOptions}
                                placeholder="ALL VECTORS"
                                icon={<RefreshCcw className="text-blue-500" />}
                                className="glass-input"
                            />
                        </div>
                        <div className="space-y-4 pt-2">
                            <Input
                                label="TEMPORAL START"
                                id="startDate"
                                name="startDate"
                                type="date"
                                value={filters.startDate}
                                onChange={handleFilterChange}
                                icon={<Calendar className="text-blue-500" />}
                                className="glass-input"
                            />
                            <Input
                                label="TEMPORAL END"
                                id="endDate"
                                name="endDate"
                                type="date"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                                icon={<Calendar className="text-blue-500" />}
                                className="glass-input"
                            />
                        </div>
                    </>
                )}
            </div>

            <div className="pt-8 space-y-4">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={generateReport}
                    className="w-full flex items-center justify-center gap-2 px-6 py-5 bg-blue-600 text-white font-black uppercase text-[10px] tracking-widest italic rounded-[2rem] shadow-xl shadow-blue-600/20 group"
                >
                    <Activity size={18} className="group-hover:rotate-12 transition-transform" /> SYNCHRONIZE GRID
                </motion.button>

                <p className="text-[8px] font-black text-slate-400 uppercase text-center tracking-[0.4em] italic leading-none opacity-50">MANUAL OVERRIDE ENABLED</p>
            </div>
        </div>
    );
};

export default ReportFilters;