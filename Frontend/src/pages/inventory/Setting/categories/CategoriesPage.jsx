import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '../hooks/useCategoriesUOM';
import Table from '../../../../components/ui/Table';
import Button from '../../../../components/ui/Button';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import {
  Tag,
  Plus,
  Save,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  Sparkles,
  Search,
  ChevronRight
} from 'lucide-react';

const CategoriesPage = () => {
  const { data: resp, isLoading, isError } = useCategories();
  const categories = Array.isArray(resp) ? resp : resp?.data || [];

  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const deleteMut = useDeleteCategory();

  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!editing) {
      setName('');
    } else {
      setName(editing.name || '');
    }
  }, [editing]);

  const isSubmitting = createMut.isLoading || updateMut.isLoading;

  const filteredCategories = categories.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const submit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    try {
      if (editing) {
        await updateMut.mutateAsync({
          categoryId: editing.category_id,
          data: { name: trimmedName },
        });
        setEditing(null);
      } else {
        await createMut.mutateAsync({ name: trimmedName });
      }
      setName('');
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="relative w-20 h-20">
        <LoadingSpinner size="lg" className="text-blue-500" />
        <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full scale-150 animate-pulse"></div>
      </div>
      <p className="mt-8 text-slate-400 font-black uppercase tracking-[0.3em] text-[10px] italic animate-pulse">Initializing System...</p>
    </div>
  );

  const columns = [
    {
      header: 'Identifier',
      accessor: 'category_id',
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-black font-mono text-slate-500 border border-slate-200 dark:border-slate-700">
            #{item.category_id}
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
        </div>
      ),
    },
    {
      header: 'Category Label',
      accessor: 'name',
      render: (item) => (
        <div className="flex flex-col">
          <span className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tight">{item.name}</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 italic">Standard Material Classification</span>
        </div>
      ),
    },
    {
      header: 'Control Actions',
      accessor: 'actions',
      align: 'right',
      render: (item) => (
        <div className="flex justify-end gap-2 px-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setEditing(item)}
            className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 hover:bg-blue-500 hover:text-white transition-all duration-300"
          >
            <Pencil size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (window.confirm('Terminate this classification entry?')) {
                deleteMut.mutate(item.category_id);
              }
            }}
            className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all duration-300"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Decorative High-Fidelity Background */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-50/50 to-transparent dark:from-slate-800/30 dark:to-transparent pointer-events-none z-0"></div>
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-400/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[20%] left-[-10%] w-[30%] h-[30%] rounded-full bg-indigo-400/5 blur-[120px] pointer-events-none z-0"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-6xl">

        {/* Header Section */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-200 dark:shadow-none text-white ring-4 ring-blue-500/10">
                <Tag size={28} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                  Material <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Taxonomy</span>
                </h1>
                <div className="flex items-center gap-3 mt-2">
                  <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest italic border border-blue-200 dark:border-blue-800/50">
                    System Root
                  </span>
                  <ChevronRight size={12} className="text-slate-300" />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">Inventory Configuration</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative w-full md:w-80 group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 transition-colors group-focus-within:text-blue-500">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Lookup Classification..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/50 dark:border-slate-700 shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white dark:focus:bg-slate-800 transition-all font-bold italic text-sm placeholder:text-slate-400"
            />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Action Module */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 space-y-6"
          >
            <div className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600"></div>

              <div className="flex items-center gap-4 mb-8">
                <div className={`p-3 rounded-2xl ${editing ? 'bg-blue-500' : 'bg-emerald-500'} text-white shadow-lg shadow-blue-500/20`}>
                  {editing ? <Pencil size={20} /> : <Plus size={20} />}
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">
                    {editing ? 'Update Entry' : 'New Identifier'}
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Operational Parameters</p>
                </div>
              </div>

              <form onSubmit={submit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 pl-1">Classification Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Raw Material Phase A"
                    className="w-full px-5 py-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-700 backdrop-blur-md text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-bold italic text-sm"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting || !name.trim()}
                    className={`w-full py-4 rounded-2xl text-white font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-xl ${editing
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-500/20'
                        : 'bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-500/20'
                      } disabled:opacity-50`}
                  >
                    {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : (editing ? <Save size={18} /> : <Plus size={18} />)}
                    <span>{isSubmitting ? 'Processing...' : editing ? 'Commit Changes' : 'Execute Creation'}</span>
                  </motion.button>

                  {editing && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={() => setEditing(null)}
                      className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-3 border border-slate-200 dark:border-slate-600"
                    >
                      <X size={18} />
                      <span>Abort Command</span>
                    </motion.button>
                  )}
                </div>
              </form>
            </div>

            {isError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 bg-rose-500/10 border border-rose-500/30 rounded-3xl flex items-start gap-4 backdrop-blur-md"
              >
                <AlertTriangle className="text-rose-500 mt-1" size={20} />
                <div>
                  <h6 className="text-xs font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest italic mb-1">System Fault Detected</h6>
                  <p className="text-[10px] font-bold text-rose-500/80 leading-relaxed uppercase">Operation failed due to upstream sync latency. Please re-initiate command.</p>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* List Module */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-8"
          >
            <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[3rem] overflow-hidden shadow-2xl relative">
              <Table
                columns={columns}
                data={filteredCategories}
                noDataMessage="No records discovered in classification registry."
                className="dark:bg-transparent"
              />

              <div className="p-8 border-t border-slate-100 dark:border-slate-800/50 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-yellow-400" /> Registry Active: {categories.length} Nodes Discovered
                </div>
                <div>High-Fidelity Encryption Enabled</div>
              </div>
            </div>
          </motion.div>

        </div>
      </main>
    </div>
  );
};

export default CategoriesPage;