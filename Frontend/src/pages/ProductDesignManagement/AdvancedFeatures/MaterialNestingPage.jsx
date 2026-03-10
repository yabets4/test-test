import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';


import {
  Scissors, LayoutGrid, Layers, Package, BarChart2, CheckCircle, XCircle, FileText, PlusCircle, Eye, Trash2,
  Workflow, Cpu, Sparkles, Activity, Info, Zap, ChevronRight, Layout, Boxes, Ruler, ArrowUpRight, Search
} from 'lucide-react';
import {
  useNestingJobs,
  useCreateNestingJob,
  useUpdateNestingJobStatus,
  useNestingLayouts,
  useCreateNestingLayout,
  useUpdateNestingLayoutStatus,
  useNestingMaterials,
  useNestingParts
} from '../hooks/useAdvanced';

const Modal = ({ isOpen, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 text-left">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[85vh] z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
              <div className="flex-1 min-w-0 pr-4">
                {title}
              </div>
              <button
                onClick={onClose}
                className="group p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <XCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 group-hover:text-rose-500 dark:group-hover:text-rose-500 transition-colors" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto custom-scrollbar">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};


const MaterialNestingPage = () => {
  const navigate = useNavigate();
  const { data: jobs = [], isLoading: isLoadingJobs } = useNestingJobs();
  const { data: nestingMaterials = [], isLoading: isLoadingMaterials } = useNestingMaterials();
  const { data: nestingParts = [], isLoading: isLoadingParts } = useNestingParts();
  const createJobMutation = useCreateNestingJob();
  const updateJobStatusMutation = useUpdateNestingJobStatus();
  const createLayoutMutation = useCreateNestingLayout();
  const updateLayoutStatusMutation = useUpdateNestingLayoutStatus();

  const [selectedJobId, setSelectedJobId] = useState('');
  const { data: jobLayouts = [], isLoading: isLoadingLayouts } = useNestingLayouts(selectedJobId);

  const nestingMaterialsArray = useMemo(() => {
    const list = nestingMaterials?.data || nestingMaterials;
    return Array.isArray(list) ? list : [];
  }, [nestingMaterials]);

  const validNestingMaterials = useMemo(() => {
    return nestingMaterialsArray.filter(m => m.width && m.height && m.width > 0 && m.height > 0);
  }, [nestingMaterialsArray]);

  const nestingPartsArray = useMemo(() => {
    const list = nestingParts?.data || nestingParts;
    return Array.isArray(list) ? list : [];
  }, [nestingParts]);

  const jobLayoutsArray = useMemo(() => {
    const list = jobLayouts?.data || jobLayouts;
    return Array.isArray(list) ? list : [];
  }, [jobLayouts]);

  const [selectedLayout, setSelectedLayout] = useState(null);
  const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);
  const [newJobFormData, setNewJobFormData] = useState({
    name: '',
    materialId: '',
    partsToNest: [],
  });
  const [formErrors, setFormErrors] = useState({});

  const loading = isLoadingJobs || isLoadingLayouts || isLoadingMaterials || isLoadingParts ||
    createJobMutation.isPending || updateJobStatusMutation.isPending ||
    createLayoutMutation.isPending || updateLayoutStatusMutation.isPending;

  const jobsArray = useMemo(() => {
    const list = jobs?.data || jobs;
    return Array.isArray(list) ? list : [];
  }, [jobs]);

  useEffect(() => {
    if (!selectedJobId && jobsArray.length > 0) {
      setSelectedJobId(jobsArray[0].job_id);
    }
  }, [jobsArray, selectedJobId]);

  const currentJob = useMemo(() => {
    return jobsArray.find(job => job.job_id === selectedJobId);
  }, [selectedJobId, jobsArray]);

  const currentMaterial = useMemo(() => {
    return nestingMaterialsArray.find(mat => mat.id === currentJob?.materialId);
  }, [currentJob, nestingMaterialsArray]);

  const handleJobSelectChange = (e) => {
    const jobId = e.target.value;
    setSelectedJobId(jobId);
    setSelectedLayout(null);
  };

  const handleLayoutSelect = (layout) => {
    setSelectedLayout(layout);
  };

  const handleOpenNewJobModal = () => {
    setNewJobFormData({
      name: '',
      materialId: (validNestingMaterials && validNestingMaterials[0])?.id || '',
      partsToNest: [{ partId: '', quantity: 1 }],
    });
    setFormErrors({});
    setIsNewJobModalOpen(true);
  };

  const handleCloseNewJobModal = () => {
    setIsNewJobModalOpen(false);
  };

  const handleNewJobFormChange = (e) => {
    const { name, value } = e.target;
    setNewJobFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePartToNestChange = (index, field, value) => {
    const newParts = [...newJobFormData.partsToNest];
    newParts[index] = { ...newParts[index], [field]: value };
    setNewJobFormData(prev => ({ ...prev, partsToNest: newParts }));
  };

  const handleAddPartToNest = () => {
    setNewJobFormData(prev => ({
      ...prev,
      partsToNest: [...prev.partsToNest, { partId: '', quantity: 1 }],
    }));
  };

  const handleRemovePartToNest = (index) => {
    const newParts = newJobFormData.partsToNest.filter((_, i) => i !== index);
    setNewJobFormData(prev => ({ ...prev, partsToNest: newParts }));
  };

  const validateNewJobForm = useCallback(() => {
    let errors = {};
    if (!newJobFormData.name.trim()) errors.name = 'Job Name is required.';
    if (!newJobFormData.materialId) errors.materialId = 'Material is required.';
    if (newJobFormData.partsToNest.length === 0) errors.partsToNest = 'At least one part is required.';
    newJobFormData.partsToNest.forEach((part, index) => {
      if (!part.partId) errors[`part-${index}-partId`] = 'Part is required.';
      if (!part.quantity || isNaN(parseInt(part.quantity)) || parseInt(part.quantity) <= 0) {
        errors[`part-${index}-quantity`] = 'Quantity must be a positive number.';
      }
    });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [newJobFormData]);

  const handleCreateNestingJob = async (e) => {
    e.preventDefault();
    if (!validateNewJobForm()) return;

    const payload = {
      name: newJobFormData.name,
      material_id: newJobFormData.materialId,
      parts: newJobFormData.partsToNest.map(p => ({ partId: p.partId, quantityToNest: parseInt(p.quantity) })),
    };

    try {
      const result = await createJobMutation.mutateAsync(payload);
      setSelectedJobId(result.job_id);
      handleCloseNewJobModal();
    } catch (error) {
      console.error('Failure:', error);
      setFormErrors({ form: 'Failed to initialize engine.' });
    }
  };

  const handleRunOptimization = async () => {
    if (!currentJob || !currentMaterial) return;

    if (!window.confirm(`Initiate optimization sequence for "${currentJob.name}"?`)) return;

    try {
      // Trigger backend optimization
      // The backend now handles the packing logic when status is set to 'Optimizing'
      await updateJobStatusMutation.mutateAsync({ jobId: currentJob.job_id, status: 'Optimizing' });

      // Since the backend waits for optimization, we can just refetch layouts here
      // invalidateQueries in the hook will handle refreshing the job list
    } catch (error) {
      console.error('Optimization error:', error);
      alert(`Optimization failed: ${error.message}`);
    }
  };

  const updateLayoutStatus = async (layoutId, newStatus) => {
    if (!window.confirm(`Commit layout to "${newStatus}" status?`)) return;
    try {
      await updateLayoutStatusMutation.mutateAsync({ layoutId, jobId: selectedJobId, status: newStatus });
    } catch (error) {
      console.error('Update failed:', error);
    }
  };

  if (loading && jobsArray.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit">
        <div className="text-center max-w-md">
          <Workflow className="w-16 h-16 text-slate-300 mx-auto mb-6" />
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-4">No Nesting Workflows</h1>
          <p className="text-slate-500 font-medium">Initialize a nesting job to begin material optimization sequences.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-pink-500 to-rose-600 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <Scissors className="w-3 h-3 text-pink-500" />
              Optimization Studio
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            Material Nesting
            <Cpu className="w-6 h-6 text-pink-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">High-precision CAD nesting logic for resource maximization.</p>
        </motion.div>

        <div className="flex items-center gap-4">
          <Button
            onClick={handleOpenNewJobModal}
            className="bg-slate-900 dark:bg-pink-600 hover:bg-slate-800 dark:hover:bg-pink-700 text-white shadow-xl shadow-pink-500/20 px-8 h-12 rounded-xl group transition-all duration-300 font-black uppercase tracking-widest text-xs"
          >
            <PlusCircle className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" />
            Initialize Job
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Job Selection & Details */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-full h-full bg-pink-500/5 transition-opacity group-hover:opacity-100 opacity-0 pointer-events-none" />

            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-8 flex items-center gap-3">
              <Workflow className="w-5 h-5 text-pink-500" />
              Active Project
            </h2>

            <Select
              label="Select Optimization Batch"
              name="selectedJob"
              value={selectedJobId}
              onChange={handleJobSelectChange}
              options={jobsArray.map(job => ({ value: job.job_id, label: job.name }))}
              placeholder="Choose batch"
              className="mb-6 rounded-2xl border-2"
            />

            <AnimatePresence mode="wait">
              {currentJob ? (
                <motion.div
                  key={currentJob.job_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Resource Configuration</p>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                          <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-black text-slate-700 dark:text-slate-300">{currentMaterial?.name || 'N/A'}</span>
                      </div>
                      <span className="text-[10px] font-black uppercase text-indigo-500 leading-none">{currentMaterial?.width} × {currentMaterial?.height} {currentMaterial?.unit}</span>
                    </div>
                    <div className="flex items-center justify-between px-1">
                      <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-full ring-1 ${currentJob.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20'
                        : currentJob.status === 'Optimizing'
                          ? 'bg-amber-500/10 text-amber-600 ring-amber-500/30 animate-pulse'
                          : 'bg-blue-500/10 text-blue-600 ring-blue-500/20'
                        }`}>
                        {currentJob.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold italic">Process Lifecycle</span>
                    </div>
                  </div>

                  <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Node Payload</p>
                    <ul className="space-y-3">
                      {(currentJob.parts || []).map(p => {
                        const partDetails = nestingPartsArray.find(mp => mp.id === p.part_id);
                        return (
                          <li key={p.part_id} className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                              {partDetails?.name || p.part_id}
                            </div>
                            <span className="font-black text-slate-900 dark:text-white">× {p.quantity_to_nest}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <Button
                    onClick={handleRunOptimization}
                    disabled={loading || currentJob.status === 'Optimizing'}
                    className="w-full h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-indigo-500/20"
                  >
                    {currentJob.status === 'Optimizing' ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Compute Optimal Path
                      </>
                    )}
                  </Button>
                </motion.div>
              ) : (
                <div className="text-center py-12">
                  <Activity className="w-12 h-12 text-slate-100 dark:text-slate-800 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest text-slate-300">Target Selection Pending</p>
                </div>
              )}
            </AnimatePresence>
          </Card>

          <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden group">
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-6 flex items-center gap-3">
              <Layers className="w-5 h-5 text-indigo-500" />
              Optimization History
            </h2>
            <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
              {jobLayoutsArray.length === 0 ? (
                <p className="text-xs text-slate-400 italic font-medium px-2 py-4">No computational outputs recorded.</p>
              ) : (
                jobLayoutsArray.map((layout, idx) => (
                  <motion.div
                    key={layout.layout_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 group/item relative overflow-hidden
                      ${selectedLayout?.layout_id === layout.layout_id
                        ? 'bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 hover:bg-white dark:hover:bg-slate-800'
                      }`}
                    onClick={() => handleLayoutSelect(layout)}
                  >
                    {selectedLayout?.layout_id === layout.layout_id && (
                      <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -mr-8 -mt-8 blur-xl" />
                    )}
                    <div className="flex items-center justify-between mb-2 gap-4">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${selectedLayout?.layout_id === layout.layout_id ? 'text-white/80' : 'text-slate-400'}`}>Sheet #{layout.sheet_index}</span>
                      <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.2em] rounded-full ring-1 ${layout.status === 'Approved'
                        ? (selectedLayout?.layout_id === layout.layout_id ? 'bg-white/20 text-white ring-white/30' : 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20')
                        : (selectedLayout?.layout_id === layout.layout_id ? 'bg-white/10 text-white/70 ring-white/10' : 'bg-amber-500/10 text-amber-600 ring-amber-500/20')
                        }`}>
                        {layout.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex flex-col">
                        <span className={`text-lg font-black tracking-tight ${selectedLayout?.layout_id === layout.layout_id ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{layout.yield_percentage}%</span>
                        <span className={`text-[9px] font-bold uppercase tracking-widest ${selectedLayout?.layout_id === layout.layout_id ? 'text-white/60' : 'text-slate-400'}`}>Yield Coefficient</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className={`text-lg font-black tracking-tight ${selectedLayout?.layout_id === layout.layout_id ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{layout.waste_percentage}%</span>
                        <span className={`text-[9px] font-bold uppercase tracking-widest ${selectedLayout?.layout_id === layout.layout_id ? 'text-white/60' : 'text-slate-400'}`}>Entropy Factor</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Visualization */}
        <div className="lg:col-span-8">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative h-full min-h-[600px] flex flex-col">
            <div className="flex items-center justify-between mb-10 px-2">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-pink-500/10 text-pink-600 flex items-center justify-center shadow-inner">
                  <Eye className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Logical Simulation</h2>
                  <p className="text-slate-400 text-sm font-medium">Real-time CAD render of the computed optimization sheet</p>
                </div>
              </div>
              {selectedLayout && (
                <div className="flex items-center gap-3">
                  {selectedLayout.status !== 'Approved' ? (
                    <Button
                      onClick={() => updateLayoutStatus(selectedLayout.layout_id, 'Approved')}
                      className="h-10 px-6 rounded-xl bg-emerald-600 text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/20"
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-2" /> Commit to Production
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 px-6 py-2 rounded-xl bg-emerald-500/5 ring-1 ring-emerald-500/20 text-emerald-600 text-[10px] font-black uppercase tracking-widest shadow-sm">
                      <CheckCircle className="w-3.5 h-3.5" /> Immutable Verification Complete
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                {selectedLayout && currentMaterial ? (
                  <motion.div
                    key={selectedLayout.layout_id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="w-full h-full flex flex-col justify-center items-center"
                  >
                    <div className="flex items-center gap-6 mb-8 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 ring-1 ring-slate-100 dark:ring-slate-700">
                      <div className="flex flex-col px-4 border-r border-slate-200 dark:border-slate-700">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5 text-center">Efficiency</span>
                        <span className="text-xl font-black text-emerald-600 tracking-tighter text-center">{selectedLayout.yield_percentage}%</span>
                      </div>
                      <div className="flex flex-col px-4 border-r border-slate-200 dark:border-slate-700">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5 text-center">Remnant Loss</span>
                        <span className="text-xl font-black text-rose-600 tracking-tighter text-center">{selectedLayout.waste_percentage}%</span>
                      </div>
                      <div className="flex flex-col px-4">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5 text-center">Node Count</span>
                        <span className="text-xl font-black text-indigo-600 tracking-tighter text-center">{selectedLayout.visual_parts?.length || 0}</span>
                      </div>
                    </div>

                    {/* Nesting Visualization Board */}
                    <div className="p-8 rounded-[2rem] bg-white dark:bg-slate-800 shadow-inner border border-slate-200 dark:border-slate-700 relative overflow-hidden">
                      <div
                        style={{
                          width: `${currentMaterial.width}px`,
                          height: `${currentMaterial.height}px`,
                          position: 'relative',
                          backgroundColor: '#f8fafc',
                          backgroundImage: `radial-gradient(#cbd5e1 1px, transparent 0)`,
                          backgroundSize: '20px 20px',
                          boxShadow: '0 0 20px rgba(0,0,0,0.05) inset'
                        }}
                        className="dark:bg-slate-900"
                      >
                        {/* Sheet Dimensions Labels */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-6 text-[10px] font-bold text-slate-400 flex items-center gap-1">
                          <Ruler className="w-3 h-3" /> {currentMaterial.width} {currentMaterial.unit}
                        </div>
                        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-10 text-[10px] font-bold text-slate-400 -rotate-90 flex items-center gap-1">
                          <Ruler className="w-3 h-3" /> {currentMaterial.height} {currentMaterial.unit}
                        </div>

                        {(selectedLayout.visual_parts || []).map((part, index) => {
                          const partDef = nestingPartsArray.find(p => p.id === (part.part_id || part.partId));
                          const displayWidth = part.rotation === 90 || part.rotation === 270 ? part.height : part.width;
                          const displayHeight = part.rotation === 90 || part.rotation === 270 ? part.width : part.height;

                          return (
                            <motion.div
                              key={`${(part.part_id || part.partId)}-${index}`}
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.01 }}
                              style={{
                                position: 'absolute',
                                left: `${part.x}px`,
                                top: `${part.y}px`,
                                width: `${displayWidth}px`,
                                height: `${displayHeight}px`,
                                transformOrigin: 'top left',
                                transform: `rotate(${part.rotation || 0}deg)`,
                              }}
                              className="p-1"
                              title={`${partDef?.name || (part.part_id || part.partId)}`}
                            >
                              <div className="w-full h-full bg-indigo-500/80 dark:bg-indigo-400/80 backdrop-blur-sm border-2 border-white/50 dark:border-white/10 rounded-sm shadow-sm hover:ring-2 hover:ring-white transition-all duration-300 flex items-center justify-center overflow-hidden">
                                <div className="text-[8px] font-black text-white/50 text-center uppercase tracking-tighter leading-none px-1">
                                  {partDef?.name || 'NODE'}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    <p className="mt-8 text-[11px] text-slate-400 font-bold italic flex items-center gap-2">
                      <Info className="w-3.5 h-3.5" /> Logical bounding-box geometry simulation. Actual pathing may vary.
                    </p>
                  </motion.div>
                ) : (
                  <div className="text-center py-24">
                    <Workflow className="w-20 h-20 text-slate-100 dark:text-slate-800 mx-auto mb-6" />
                    <h3 className="text-xl font-black text-slate-300 uppercase tracking-widest">Awaiting Simulation Feed</h3>
                    <p className="text-slate-300 text-xs italic mt-2">Select a computational output from the history ledger to visualize architecture.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>

      {/* New Nesting Job Modal */}
      <Modal
        isOpen={isNewJobModalOpen}
        onClose={handleCloseNewJobModal}
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-pink-500/10 text-pink-600">
              <Workflow className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Optimization Request</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white whitespace-nowrap">Workflow Initialization</h3>
            </div>
          </div>
        }
      >
        <form onSubmit={handleCreateNestingJob} className="space-y-8 p-2 max-h-[75vh] overflow-y-auto custom-scrollbar pr-4">
          <Input
            label="Batch Identification"
            name="name"
            value={newJobFormData.name}
            onChange={handleNewJobFormChange}
            placeholder="e.g., PRECISION-BOM-ALPHA"
            required
            error={formErrors.name}
            className="rounded-2xl border-2"
          />
          <Select
            label="Base Architecture Material"
            name="materialId"
            value={newJobFormData.materialId}
            onChange={handleNewJobFormChange}
            options={(validNestingMaterials || []).map(mat => ({ value: mat.id, label: `${mat.name} (${mat.width} × ${mat.height} ${mat.unit})` }))}
            placeholder="Choose resource"
            required
            error={formErrors.materialId}
            className="rounded-2xl border-2"
          />

          <div className="p-6 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-6 px-2">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                <Boxes className="w-4 h-4 text-indigo-500" />
                Node Configuration
              </h3>
              <Button type="button" variant="secondary" onClick={handleAddPartToNest} className="h-8 text-[10px] font-black uppercase tracking-widest px-4 rounded-lg bg-pink-500/10 text-pink-600 border-0">
                Add Node
              </Button>
            </div>

            {formErrors.partsToNest && <p className="text-rose-500 text-[10px] font-bold px-2 mb-4">{formErrors.partsToNest}</p>}

            <div className="space-y-4">
              {newJobFormData.partsToNest.map((part, index) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end p-5 rounded-[2rem] bg-white dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 relative group"
                >
                  <div className="md:col-span-7">
                    {nestingPartsArray.length === 0 ? (
                      <div className="p-4 bg-amber-500/10 rounded-xl border border-amber-500/20 text-center">
                        <p className="text-[10px] font-bold text-amber-600 uppercase mb-2">No Manufacturable Products</p>
                        <p className="text-[10px] text-slate-500 mb-3 italic">Define "Width" & "Height" in Product Catalog to enable nesting.</p>
                        <Button type="button" variant="secondary" className="h-8 text-[10px]" onClick={() => navigate('/product/product-catalog')}>
                          Go to Registry
                        </Button>
                      </div>
                    ) : (
                      <Select
                        label="Product to Manufacture"
                        name="partId"
                        value={part.partId}
                        onChange={(e) => handlePartToNestChange(index, 'partId', e.target.value)}
                        options={(nestingPartsArray || []).map(p => ({ value: p.id, label: p.name }))}
                        placeholder="Select design"
                        required
                        error={formErrors[`part-${index}-partId`]}
                        className="rounded-xl"
                      />
                    )}
                  </div>
                  <div className="md:col-span-3">
                    <Input
                      label="Quantity"
                      name="quantity"
                      type="number"
                      value={part.quantity}
                      onChange={(e) => handlePartToNestChange(index, 'quantity', e.target.value)}
                      placeholder="1"
                      min="1"
                      required
                      error={formErrors[`part-${index}-quantity`]}
                      className="rounded-xl font-black"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end pb-2">
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemovePartToNest(index)}
                      className="w-9 h-9 p-0 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-500 border-0 opacity-40 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {formErrors.form && <p className="text-rose-500 text-center font-black text-[10px] uppercase">{formErrors.form}</p>}

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCloseNewJobModal}
              disabled={loading}
              className="h-12 px-6 rounded-xl font-bold border-2"
            >
              Cancel Request
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-12 px-12 rounded-xl bg-slate-900 dark:bg-pink-600 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-pink-500/20"
            >
              {loading ? <LoadingSpinner size="sm" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Launch Sequence
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MaterialNestingPage;