import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Search, PlusCircle, Eye, Edit, Archive, Play, LayoutGrid,
  Sparkles, Activity, FileText, Filter, MoreHorizontal,
  ChevronRight, ArrowUpRight, Palette, Layers, Box, Info
} from 'lucide-react';
import { useDesignsList, useUpdateDesign, useUpdateDesignStatus } from '../hooks/useDesigns';

const designTemplateTypes = [
  { value: '', label: 'All Architectures' },
  { value: 'Interior Style', label: 'Interior Style' },
  { value: 'Component Design', label: 'Component Design' },
  { value: 'Material Palette', label: 'Material Palette' },
];

const designTemplateStatuses = [
  { value: '', label: 'All Lifecycle' },
  { value: 'Active', label: 'Active' },
  { value: 'Archived', label: 'Archived' },
  { value: 'Draft', label: 'Draft' },
];

const DesignLibraryPage = () => {
  const navigate = useNavigate();
  const [designTemplates, setDesignTemplates] = useState([]);
  const { data: designsRes, isLoading: loading, isError: apiError, error: apiErrorObj, refetch } = useDesignsList();
  const updateDesign = useUpdateDesign();
  const updateStatus = useUpdateDesignStatus();
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    if (designsRes) {
      const list = designsRes.data ? designsRes.data : designsRes;
      const normalized = (Array.isArray(list) ? list : []).map(item => ({
        ...item,
        id: item.design_id || item.designId || item.id || item._id || ''
      }));
      setDesignTemplates(normalized);
    }
  }, [designsRes]);

  useEffect(() => {
    refetch && refetch();
  }, [refetch]);

  const filteredDesignTemplates = useMemo(() => {
    let currentTemplates = [...designTemplates];

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      currentTemplates = currentTemplates.filter(template =>
        (template.name || '').toLowerCase().includes(lowerCaseSearchTerm) ||
        (template.description || '').toLowerCase().includes(lowerCaseSearchTerm) ||
        (template.id || '').toLowerCase().includes(lowerCaseSearchTerm) ||
        (template.type || '').toLowerCase().includes(lowerCaseSearchTerm) ||
        (Array.isArray(template.tags) ? template.tags.some(tag => (tag || '').toLowerCase().includes(lowerCaseSearchTerm)) : false)
      );
    }

    if (selectedType) {
      currentTemplates = currentTemplates.filter(template => template.type === selectedType);
    }

    if (selectedStatus) {
      currentTemplates = currentTemplates.filter(template => template.status === selectedStatus);
    }

    return currentTemplates.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [designTemplates, searchTerm, selectedType, selectedStatus]);

  const handleToggleStatus = async (templateId, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Archived' : 'Active';
    setDesignTemplates(prevTemplates =>
      prevTemplates.map(t =>
        t.id === templateId ? { ...t, status: newStatus } : t
      )
    );
    try {
      await updateStatus.mutateAsync({ id: templateId, status: newStatus });
    } catch (err) {
      setError('Failed to update template status. Please try again.');
      setDesignTemplates(prevTemplates =>
        prevTemplates.map(t =>
          t.id === templateId ? { ...t, status: currentStatus } : t
        )
      );
      console.error('Toggle status error:', err);
    }
  };

  if (loading && designTemplates.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit">
        <LoadingSpinner size="lg" />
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
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <Palette className="w-3 h-3 text-indigo-500" />
              Creative Asset Management
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            Design Templates
            <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">High-fidelity architectural blueprints and visual design standards.</p>
        </motion.div>

        <div className="flex items-center gap-4">
          <Button
            onClick={() => navigate('/product/design-library/new')}
            className="bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/20 px-8 h-12 rounded-xl group transition-all duration-300 font-black uppercase tracking-widest text-xs"
          >
            <PlusCircle className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" />
            Forge New Design
          </Button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 rounded-2xl bg-rose-500/10 border-2 border-rose-500/20 text-rose-600 text-sm font-bold flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <XCircle className="w-5 h-5" />
            {error}
          </div>
          <Button variant="secondary" size="sm" onClick={() => { setError(null); refetch(); }} className="h-8">Retry Fetch</Button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filters Panel */}
        <div className="lg:col-span-12">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-slate-500/5 pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-end gap-6">
              <div className="flex-1">
                <Input
                  label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Asset Search</span>}
                  type="text"
                  placeholder="Search by Name, Vision, or Resource ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="rounded-2xl border-2 pl-12 h-14 bg-white dark:bg-slate-950 font-medium"
                  icon={<Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />}
                />
              </div>
              <div className="flex flex-wrap gap-4 items-end">
                <div className="w-56">
                  <Select
                    label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Design Category</span>}
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    options={designTemplateTypes}
                    className="rounded-xl border-2"
                  />
                </div>
                <div className="w-48">
                  <Select
                    label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Lifecycle</span>}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    options={designTemplateStatuses}
                    className="rounded-xl border-2"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Templates Grid/List */}
        <div className="lg:col-span-12">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-10 px-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                  <LayoutGrid className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Design Gallery</h2>
                  <p className="text-slate-400 text-sm font-medium">{filteredDesignTemplates.length} templates registered</p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col justify-center items-center py-24 space-y-4">
                <LoadingSpinner size="lg" />
                <p className="text-slate-500 font-medium animate-pulse">Syncing Visual Matrix...</p>
              </div>
            ) : filteredDesignTemplates.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 dark:bg-slate-800/50 rounded-[4rem] border-4 border-dashed border-slate-100 dark:border-slate-800">
                <Box className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No Designs Found</p>
                <p className="text-slate-300 text-xs italic mt-2">Scale back search constraints to identify assets.</p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b-2 border-slate-100 dark:border-slate-800">
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Blueprint</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Classification</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Vision Summary</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Lifecycle</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Last Mutation</th>
                      <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredDesignTemplates.map((template, idx) => (
                      <motion.tr
                        key={template.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all duration-300 italic-none"
                      >
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-tighter text-indigo-500 mb-1 leading-none">{template.id}</span>
                            <span className="text-sm font-black text-slate-900 dark:text-white leading-tight">{template.name || 'Untitled Vision'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                              {template.type === 'Interior Style' ? <Layers className="w-4 h-4" /> : <Box className="w-4 h-4" />}
                            </div>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{template.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-xs truncate italic">
                            {template.description || "No vision documentation provided."}
                          </p>
                        </td>
                        <td className="px-6 py-6">
                          <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] rounded-full ring-1 shadow-sm ${template.status === 'Active' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/30' :
                              template.status === 'Archived' ? 'bg-slate-500/10 text-slate-600 ring-slate-500/30' :
                                'bg-amber-500/10 text-amber-600 ring-amber-500/30'
                            }`}>
                            {template.status}
                          </span>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                              {template.lastUpdated ? new Date(template.lastUpdated).toLocaleDateString() : 'N/A'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Immutable Record</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => navigate(`/product/design-library/${template.id}/detail`)}
                              className="w-10 h-10 p-0 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 hover:bg-white dark:hover:bg-slate-700 shadow-sm"
                              title="Inspect Architecture"
                            >
                              <Eye className="w-4 h-4 text-indigo-500" />
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => navigate(`/product/design-library/${template.id}/edit`)}
                              className="w-10 h-10 p-0 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 hover:bg-white dark:hover:bg-slate-700 shadow-sm"
                              title="Refine Blueprint"
                            >
                              <Edit className="w-4 h-4 text-emerald-500" />
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleToggleStatus(template.id, template.status)}
                              className={`w-10 h-10 p-0 rounded-xl border-0 shadow-sm transition-all duration-300 ${template.status === 'Active'
                                  ? 'bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white'
                                }`}
                              title={template.status === 'Active' ? 'Archive Asset' : 'Restore Asset'}
                            >
                              {template.status === 'Active' ? (
                                <Archive className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DesignLibraryPage;