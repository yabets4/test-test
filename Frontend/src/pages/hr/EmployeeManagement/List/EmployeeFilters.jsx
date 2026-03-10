// pages/hr/EmployeeManagement/List/EmployeeFilters.jsx

import React from 'react';
import { Search, Filter, Hash, UserCircle, Building, SlidersHorizontal, RotateCcw } from 'lucide-react';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { motion } from 'framer-motion';

const departments = [
  { value: '', label: 'All Sectors' },
  { value: 'HR', label: 'Human Resources' },
  { value: 'Finance', label: 'Fiscal Operations' },
  { value: 'IT', label: 'Cyber Infrastructure' },
  { value: 'Operations', label: 'Strategic Deployment' },
];

const employeeStatuses = [
  { value: 'active', label: 'Operational' },
  { value: 'inactive', label: 'Standby' },
  { value: 'on-leave', label: 'Deployment Recall' },
  { value: 'all', label: 'Full Spectrum' },
];

const EmployeeFilters = ({
  searchTerm,
  setSearchTerm,
  filterDepartment,
  setFilterDepartment,
  filterStatus,
  setFilterStatus,
  clearFilters,
}) => {
  return (
    <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 p-8 mb-10 shadow-2xl relative overflow-hidden group">
      {/* Decorative Line */}
      <div className="absolute top-0 left-0 w-2 h-full bg-blue-500 opacity-20"></div>

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-lg">
            <SlidersHorizontal size={20} />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
              Parameter Scan
            </h2>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Signal Filtering & Query</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 w-full flex-1 lg:max-w-6xl">
          <div className="relative group/input xl:col-span-1">
            <Input
              type="text"
              placeholder="Query Name / ID / Protocol..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl h-14 pl-12 focus:ring-2 focus:ring-blue-500 transition-all font-bold italic uppercase text-xs"
            />
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-blue-500 transition-colors" />
          </div>

          <Select
            options={departments}
            value={filterDepartment}
            onChange={setFilterDepartment}
            placeholder="Operational Sector"
            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
          />

          <Select
            options={employeeStatuses}
            value={filterStatus}
            onChange={setFilterStatus}
            placeholder="Signal Status"
            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
          />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={clearFilters}
            className="h-14 flex items-center justify-center gap-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest italic text-slate-600 dark:text-slate-300 hover:border-blue-500/50 hover:bg-white dark:hover:bg-slate-700 transition-all shadow-xl"
          >
            <RotateCcw size={14} />
            Reset Matrix
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeFilters;