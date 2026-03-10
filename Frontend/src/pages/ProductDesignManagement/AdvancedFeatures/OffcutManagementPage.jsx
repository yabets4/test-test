import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';

import {
  SquaresExclude, BoxSelect, PlusCircle, Search, Trash2, CheckCircle, XCircle, PackageOpen, LayoutGrid, DollarSign, BarChart2, Bell, X,
  Activity, Sparkles, ChevronRight, Info, Layers, Save , Scissors, Ruler, Layout, ArrowUpRight
} from 'lucide-react';
import {
  useOffcuts,
  useCreateOffcut,
  useUpdateOffcut,
  useDeleteOffcut,
  useNestingMaterials,
  useNestingJobs
} from '../hooks/useAdvanced';

const OffcutManagementPage = () => {
  const [filters, setFilters] = useState({
    materialId: '',
    status: '',
    minWidth: '',
    minHeight: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState([]);

  const { data: offcutsData = [], isLoading: isLoadingOffcuts } = useOffcuts(filters);
  const { data: nestingMaterials = [], isLoading: isLoadingMaterials } = useNestingMaterials();
  const { data: nestingJobs = [], isLoading: isLoadingJobs } = useNestingJobs();
  const createOffcutMutation = useCreateOffcut();
  const updateOffcutMutation = useUpdateOffcut();
  const deleteOffcutMutation = useDeleteOffcut();

  const offcuts = useMemo(() => {
    const list = offcutsData?.data || offcutsData;
    return Array.isArray(list) ? list : [];
  }, [offcutsData]);

  const nestingMaterialsArray = useMemo(() => {
    const list = nestingMaterials?.data || nestingMaterials;
    if (Array.isArray(list)) return list;
    if (!list) return [];
    try { return Object.values(list); } catch (e) { return []; }
  }, [nestingMaterials]);

  const nestingJobsArray = useMemo(() => {
    const list = nestingJobs?.data || nestingJobs;
    if (Array.isArray(list)) return list;
    if (!list) return [];
    try { return Object.values(list); } catch (e) { return []; }
  }, [nestingJobs]);

  const [isAddOffcutModalOpen, setIsAddOffcutModalOpen] = useState(false);
  const [newOffcutFormData, setNewOffcutFormData] = useState({
    materialId: '',
    width: '',
    height: '',
    originJobId: '',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (nestingMaterialsArray.length > 0 && !newOffcutFormData.materialId) {
      setNewOffcutFormData(prev => ({ ...prev, materialId: nestingMaterialsArray[0].id }));
    }
  }, [nestingMaterialsArray, newOffcutFormData.materialId]);

  const loading = isLoadingOffcuts || createOffcutMutation.isPending || updateOffcutMutation.isPending || deleteOffcutMutation.isPending;

  const addNotification = useCallback((type, message) => {
    setNotifications(prev => [...prev, { id: Date.now(), type, message, timestamp: new Date() }]);
  }, []);

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const materialsOptions = useMemo(() => nestingMaterialsArray.map(m => ({ value: m.id, label: m.name })), [nestingMaterialsArray]);
  const jobsOptions = useMemo(() => nestingJobsArray.map(j => ({ value: j.job_id || j.id, label: `${j.name}` })), [nestingJobsArray]);
  const offcutStatusOptions = useMemo(() => [
    { value: 'Available', label: 'Available' },
    { value: 'Reserved', label: 'Reserved' },
    { value: 'Consumed', label: 'Consumed' },
    { value: 'Scrapped', label: 'Scrapped' },
  ], []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredOffcuts = useMemo(() => {
    return offcuts.filter(offcut => {
      const material = nestingMaterialsArray.find(m => m.id === (offcut.material_id || offcut.materialId));
      const originJob = nestingJobsArray.find(j => (j.job_id || j.id) === (offcut.origin_job_id || offcut.originJobId));

      const fullTextSearch = `${offcut.offcut_id || offcut.id} ${material?.name || ''} ${offcut.width}x${offcut.height} ${offcut.unit || ''} ${offcut.status} ${originJob?.name || ''}`.toLowerCase();
      const matchesSearchTerm = searchTerm.toLowerCase().split(' ').every(term => fullTextSearch.includes(term));

      return matchesSearchTerm;
    });
  }, [offcuts, searchTerm, nestingMaterialsArray, nestingJobsArray]);

  const validateNewOffcutForm = useCallback(() => {
    let errors = {};
    if (!newOffcutFormData.materialId) errors.materialId = 'Material is required.';
    if (!newOffcutFormData.width || isNaN(parseFloat(newOffcutFormData.width)) || parseFloat(newOffcutFormData.width) <= 0) {
      errors.width = 'Width must be a positive number.';
    }
    if (!newOffcutFormData.height || isNaN(parseFloat(newOffcutFormData.height)) || parseFloat(newOffcutFormData.height) <= 0) {
      errors.height = 'Height must be a positive number.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [newOffcutFormData]);

  const handleAddOffcut = async (e) => {
    e.preventDefault();
    if (!validateNewOffcutForm()) return;

    const material = nestingMaterialsArray.find(m => m.id === newOffcutFormData.materialId);
    const newOffcut = {
      material_id: newOffcutFormData.materialId,
      width: parseFloat(newOffcutFormData.width),
      height: parseFloat(newOffcutFormData.height),
      unit: material?.unit || 'units',
      status: 'Available',
      origin_job_id: newOffcutFormData.originJobId || null,
      area: parseFloat(newOffcutFormData.width) * parseFloat(newOffcutFormData.height),
    };

    try {
      await createOffcutMutation.mutateAsync(newOffcut);
      handleCloseAddOffcutModal();
      addNotification('success', `New offcut added to inventory.`);
    } catch (error) {
      console.error('Failed to add offcut:', error);
      setFormErrors({ form: 'Failed to add offcut. Please try again.' });
      addNotification('error', `Entry failure: ${error.message}`);
    }
  };

  const handleUpdateOffcutStatus = async (id, newStatus, reservationJobId = null) => {
    if (!window.confirm(`Commit status transition to "${newStatus}" for offcut ${id}?`)) return;
    try {
      const data = {
        status: newStatus,
        reserved_for_job_id: newStatus === 'Reserved' ? reservationJobId : (newStatus === 'Available' ? null : undefined),
        consumed_by_job_id: newStatus === 'Consumed' ? reservationJobId : (newStatus === 'Available' ? null : undefined),
      };

      await updateOffcutMutation.mutateAsync({ offcutId: id, data });
      addNotification('success', `Offcut ${id} status updated.`);
    } catch (error) {
      console.error('Update failure:', error);
      addNotification('error', `Transition failed: ${error.message}`);
    }
  };

  const handleDeleteOffcut = async (id) => {
    if (!window.confirm(`Decommission offcut ${id} permanently?`)) return;
    try {
      await deleteOffcutMutation.mutateAsync(id);
      addNotification('success', `Offcut purged from inventory.`);
    } catch (error) {
      console.error('Deletion failure:', error);
      addNotification('error', `Purge failed: ${error.message}`);
    }
  };

  const handleOpenAddOffcutModal = () => {
    setNewOffcutFormData({
      materialId: nestingMaterials[0]?.id || '',
      width: '',
      height: '',
      originJobId: '',
    });
    setFormErrors({});
    setIsAddOffcutModalOpen(true);
  };

  const handleCloseAddOffcutModal = () => {
    setIsAddOffcutModalOpen(false);
  };

  const handleNewOffcutFormChange = (e) => {
    const { name, value } = e.target;
    setNewOffcutFormData(prev => ({ ...prev, [name]: value }));
  };

  const calculateMetrics = useMemo(() => {
    let totalAvailableArea = 0;
    let totalReservedArea = 0;
    let totalScrappedArea = 0;
    let totalValueAvailable = 0;

    offcuts.forEach(offcut => {
      const material = nestingMaterialsArray.find(m => m.id === (offcut.material_id || offcut.materialId));
      const costPerSqUnit = material ? material.cost_per_sq_unit || material.costPerSqUnit : 0;
      const area = parseFloat(offcut.area) || 0;
      const value = area * costPerSqUnit;

      switch (offcut.status) {
        case 'Available':
          totalAvailableArea += area;
          totalValueAvailable += value;
          break;
        case 'Reserved':
          totalReservedArea += area;
          break;
        case 'Scrapped':
          totalScrappedArea += area;
          break;
        default:
          break;
      }
    });

    const totalOffcutArea = offcuts.reduce((sum, offcut) => sum + (parseFloat(offcut.area) || 0), 0);
    const utilizationRate = totalOffcutArea > 0 ? ((totalAvailableArea + totalReservedArea) / totalOffcutArea) * 100 : 0;

    return {
      totalAvailableArea: totalAvailableArea.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      totalReservedArea: totalReservedArea.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      totalScrappedArea: totalScrappedArea.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      totalValueAvailable: totalValueAvailable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      utilizationRate: utilizationRate.toFixed(1),
      unit: nestingMaterialsArray[0]?.unit || 'in',
    };
  }, [offcuts, nestingMaterialsArray]);

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-purple-500 to-emerald-500 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <Scissors className="w-3 h-3 text-purple-500" />
              Resource Optimization
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            Offcut Inventory
            <Sparkles className="w-6 h-6 text-emerald-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Manage and repurpose remnant materials for automated nesting.</p>
        </motion.div>

        <div className="flex items-center gap-4">
          <Button
            onClick={handleOpenAddOffcutModal}
            className="bg-slate-900 dark:bg-purple-600 hover:bg-slate-800 dark:hover:bg-purple-700 text-white shadow-xl shadow-purple-500/20 px-8 h-12 rounded-xl group transition-all duration-300 font-black uppercase tracking-widest text-xs"
          >
            <PlusCircle className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" />
            Log New Offcut
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {notifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8 space-y-3"
          >
            {notifications.slice(-3).map(note => (
              <div
                key={note.id}
                className={`flex items-center justify-between p-4 rounded-2xl shadow-xl ring-1 backdrop-blur-md
                  ${note.type === 'success' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                    note.type === 'error' ? 'bg-rose-500/10 text-rose-600 ring-rose-500/20' :
                      'bg-blue-500/10 text-blue-600 ring-blue-500/20'
                  }`}
              >
                <div className="flex items-center gap-3">
                  {note.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                  <p className="text-sm font-bold" dangerouslySetInnerHTML={{ __html: note.message }}></p>
                </div>
                <button onClick={() => clearNotification(note.id)} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6 rounded-[2rem] bg-indigo-500 text-white border-0 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-4">
                <LayoutGrid className="w-6 h-6 opacity-60" />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-60 px-2.5 py-1 rounded-full bg-black/10">Active Stock</span>
              </div>
              <div>
                <p className="text-4xl font-black mb-1">{calculateMetrics.totalAvailableArea}</p>
                <p className="text-xs font-bold uppercase tracking-widest opacity-80 flex items-center gap-1.5">
                  Available {calculateMetrics.unit}²
                  <ArrowUpRight className="w-3 h-3" />
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-4">
                <BoxSelect className="w-6 h-6 text-yellow-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-yellow-600 px-2.5 py-1 rounded-full bg-yellow-500/10">Allocated</span>
              </div>
              <div>
                <p className="text-4xl font-black text-slate-900 dark:text-white mb-1">{calculateMetrics.totalReservedArea}</p>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Reserved {calculateMetrics.unit}²</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-6 h-6 text-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 px-2.5 py-1 rounded-full bg-emerald-500/10">Financials</span>
              </div>
              <div>
                <p className="text-4xl font-black text-slate-900 dark:text-white mb-1">${calculateMetrics.totalValueAvailable}</p>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Inventory Liquidity</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-6 rounded-[2rem] bg-slate-900 text-white border-0 shadow-xl relative overflow-hidden group">
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full -mr-16 -mb-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-4">
                <Activity className="w-6 h-6 text-purple-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/40 px-2.5 py-1 rounded-full bg-white/5">Performance</span>
              </div>
              <div>
                <p className="text-4xl font-black mb-1">{calculateMetrics.utilizationRate}%</p>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Avg. Utilization</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Search & Filters */}
        <div className="lg:col-span-12">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-slate-500/5 pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-end gap-6">
              <div className="flex-1">
                <Input
                  label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Universal Search</span>}
                  name="searchTerm"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder="Search by ID, material lineage, Job ID, dimension parameters..."
                  className="rounded-2xl border-2 pl-12 h-14 bg-white dark:bg-slate-950 font-medium"
                  icon={<Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />}
                />
              </div>
              <div className="flex flex-wrap gap-4 items-end">
                <div className="w-48">
                  <Select
                    label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Material Base</span>}
                    name="materialId"
                    value={filters.materialId}
                    onChange={handleFilterChange}
                    options={[{ value: '', label: 'All Resources' }, ...materialsOptions]}
                    className="rounded-xl border-2"
                  />
                </div>
                <div className="w-40">
                  <Select
                    label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Lifecycle</span>}
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                    options={[{ value: '', label: 'All Status' }, ...offcutStatusOptions]}
                    className="rounded-xl border-2"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Inventory List */}
        <div className="lg:col-span-12">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-10 px-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                  <PackageOpen className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Traceable Remnants</h2>
                  <p className="text-slate-400 text-sm font-medium">{filteredOffcuts.length} entries matching search criteria</p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col justify-center items-center py-24 space-y-4">
                <LoadingSpinner size="lg" />
                <p className="text-slate-500 font-medium animate-pulse">Syncing Resource Ledger...</p>
              </div>
            ) : filteredOffcuts.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 dark:bg-slate-800/50 rounded-[4rem] border-4 border-dashed border-slate-100 dark:border-slate-800">
                <SquaresExclude className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-sm text-center">No Remnants Identified</p>
                <p className="text-slate-300 text-xs italic mt-2 text-center">Adjust filter constraints or log new offcut data.</p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b-2 border-slate-100 dark:border-slate-800">
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Descriptor</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Dimensions</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Valuation</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Context</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Lifecycle</th>
                      <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredOffcuts.map((offcut, idx) => {
                      const material = nestingMaterialsArray.find(m => m.id === offcut.material_id);
                      const originJob = nestingJobsArray.find(j => (j.job_id || j.id) === offcut.origin_job_id);
                      const reservedForJob = offcut.reserved_for_job_id ? nestingJobsArray.find(j => (j.job_id || j.id) === offcut.reserved_for_job_id) : null;
                      const consumedByJob = offcut.consumed_by_job_id ? nestingJobsArray.find(j => (j.job_id || j.id) === offcut.consumed_by_job_id) : null;

                      return (
                        <motion.tr
                          key={offcut.offcut_id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all duration-300"
                        >
                          <td className="px-6 py-6">
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black uppercase tracking-tighter text-indigo-500 mb-1 leading-none">{offcut.offcut_id}</span>
                              <span className="text-sm font-black text-slate-900 dark:text-white leading-tight">{material?.name || 'Undefined Resource'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                                <Ruler className="w-4 h-4" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight">{offcut.width} × {offcut.height}</span>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{offcut.unit}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{parseFloat(offcut.area).toFixed(2)} {offcut.unit}²</span>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Surface Area</span>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="flex flex-col gap-1">
                              {originJob ? (
                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                  From: {originJob.name || originJob.id}
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-300 italic font-medium">Manual Injection</span>
                              )}
                              {reservedForJob && (
                                <div className="flex items-center gap-2 text-[10px] font-black text-amber-500 uppercase tracking-widest">
                                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                  Queue: {reservedForJob.name}
                                </div>
                              )}
                              {consumedByJob && (
                                <div className="flex items-center gap-2 text-[10px] font-black text-blue-500 uppercase tracking-widest">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                  Finalized By: {consumedByJob.name}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] rounded-full ring-1 shadow-sm ${offcut.status === 'Available' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/30' :
                                offcut.status === 'Reserved' ? 'bg-amber-500/10 text-amber-600 ring-amber-500/30' :
                                  offcut.status === 'Consumed' ? 'bg-blue-500/10 text-blue-600 ring-blue-500/30' :
                                    'bg-rose-500/10 text-rose-600 ring-rose-500/30'
                              }`}>
                              {offcut.status}
                            </span>
                          </td>
                          <td className="px-6 py-6 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                              {offcut.status === 'Available' && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleUpdateOffcutStatus(offcut.offcut_id, 'Reserved', 'JOB-004')}
                                  className="h-9 px-4 rounded-xl font-bold bg-white dark:bg-slate-800 shadow-sm border-0"
                                >
                                  Reserve
                                </Button>
                              )}
                              {offcut.status === 'Reserved' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleUpdateOffcutStatus(offcut.offcut_id, 'Consumed', offcut.reserved_for_job_id)}
                                  className="h-9 px-4 rounded-xl font-bold bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 border-0"
                                >
                                  Consume
                                </Button>
                              )}
                              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleUpdateOffcutStatus(offcut.offcut_id, 'Scrapped')}
                                  disabled={loading}
                                  className="w-8 h-8 p-0 rounded-lg bg-transparent hover:bg-rose-500 hover:text-white border-0"
                                  title="Scrap Remnant"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleDeleteOffcut(offcut.offcut_id)}
                                  disabled={loading}
                                  className="w-8 h-8 p-0 rounded-lg bg-transparent hover:bg-rose-700 hover:text-white border-0"
                                  title="Delete Entry"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Add New Offcut Modal */}
      <ModalWithForm
        isOpen={isAddOffcutModalOpen}
        onClose={handleCloseAddOffcutModal}
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Inventory Registration</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white whitespace-nowrap">Offcut Metadata</h3>
            </div>
          </div>
        }
      >
        <form onSubmit={handleAddOffcut} className="space-y-8 p-2">
          <Select
            label="Resource Category"
            name="materialId"
            value={newOffcutFormData.materialId}
            onChange={handleNewOffcutFormChange}
            options={materialsOptions}
            placeholder="Select material lineage"
            required
            error={formErrors.materialId}
            className="rounded-2xl border-2"
          />

          <div className="grid grid-cols-2 gap-6 p-6 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800">
            <Input
              label="Dimensional X (Width)"
              name="width"
              type="number"
              value={newOffcutFormData.width}
              onChange={handleNewOffcutFormChange}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              required
              error={formErrors.width}
              className="rounded-xl border-2 font-black"
            />
            <Input
              label="Dimensional Y (Height)"
              name="height"
              type="number"
              value={newOffcutFormData.height}
              onChange={handleNewOffcutFormChange}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              required
              error={formErrors.height}
              className="rounded-xl border-2 font-black"
            />
          </div>

          <Select
            label="Origin Job Context (Operational Traceability)"
            name="originJobId"
            value={newOffcutFormData.originJobId}
            onChange={handleNewOffcutFormChange}
            options={[{ value: '', label: 'Manual Entry (No Job Correlation)' }, ...jobsOptions]}
            placeholder="Search Jobs..."
            className="rounded-2xl border-2"
          />

          {formErrors.form && <p className="text-rose-500 text-center text-xs font-black uppercase">{formErrors.form}</p>}

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCloseAddOffcutModal}
              disabled={loading}
              className="h-12 px-6 rounded-xl font-bold border-2"
            >
              Abort Entry
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-12 px-12 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-500/20"
            >
              {loading ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4 mr-2" />}
              Register Remnant
            </Button>
          </div>
        </form>
      </ModalWithForm>
    </div>
  );
};

export default OffcutManagementPage;