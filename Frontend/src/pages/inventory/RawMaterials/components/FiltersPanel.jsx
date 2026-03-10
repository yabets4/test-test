// pages/InventoryManagement/components/FiltersPanel.jsx

import React from 'react';
import { motion } from 'framer-motion';
import Select from '../../../../components/ui/Select';
import Input from '../../../../components/ui/input';
import Button from '../../../../components/ui/Button';
import { FileText, Filter, Calendar, Tag, RefreshCcw, Activity, Download } from 'lucide-react';

const FiltersPanel = ({
  reportType,
  setReportType,
  filters,
  handleFilterChange,
  reportTypeOptions,
  rawMaterialOptions,
  categoryOptions,
  movementTypeOptions,
  onGenerate,
  onExport
}) => {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4 mb-2 border-b border-slate-200 dark:border-slate-700/50 pb-6">
        <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg">
          <Filter size={20} />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none">Matrix Filter</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <Select
            label="ARCHIVE PERSPECTIVE"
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
              label="GENETIC CLASS"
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
                label="FLUX VECTOR"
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
            <div>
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
            </div>
            <div>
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

      <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onGenerate}
          className="px-8 py-4 bg-blue-600 text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3"
        >
          <Activity size={18} /> SYNCHRONIZE GRID
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onExport}
          className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl flex items-center justify-center gap-3"
        >
          <Download size={18} className="text-blue-500" /> EXPORT CSV
        </motion.button>
      </div>
    </div>
  );
};

export default FiltersPanel;
