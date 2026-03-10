import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, Trash2, ChevronRight, Loader2, LayoutGrid,
  Search, Building2, Filter, Plus, ArrowRight
} from 'lucide-react';
import { useDepartments, useCreateDepartment, useDeleteDepartment } from '../hooks/useDepartments';
import DepartmentForm from './DepartmentForm';
import JobsList from './JobsList';
import OrgStructure from './OrgStructure';
import MessageModal from '../../../components/ui/MessageModal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import { Network } from 'lucide-react';

export default function DepartmentsPage() {
  const { data: deptsData, isLoading } = useDepartments();
  const depts = deptsData?.data || [];
  const create = useCreateDepartment();
  const del = useDeleteDepartment();

  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('directory'); // 'directory' or 'hierarchy'
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [toDeleteDept, setToDeleteDept] = useState(null);

  // Filter logic for the sidebar search
  const filteredDepts = useMemo(() => {
    return depts.filter(d =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [depts, searchTerm]);

  const handleCreate = async (payload) => {
    await create.mutateAsync(payload);
  };

  const handleDelete = (e, departmentId) => {
    e.stopPropagation();
    setToDeleteDept(departmentId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!toDeleteDept) return setShowDeleteModal(false);
    await del.mutateAsync(toDeleteDept);
    if (selected === toDeleteDept) setSelected(null);
    setToDeleteDept(null);
    setShowDeleteModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 relative font-sans text-slate-800 dark:text-slate-200 selection:bg-blue-100 dark:selection:bg-blue-900 pb-20 transition-colors duration-500">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-50/50 via-transparent to-transparent dark:from-blue-950/20 pointer-events-none z-0"></div>
      <div className="absolute top-40 -left-20 w-80 h-80 bg-blue-400/10 dark:bg-blue-500/5 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="relative z-10 container mx-auto px-4 max-w-[1440px] py-8">
        {/* Header Section */}
        <motion.header
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Building2 size={12} />
                Organization Hub
              </div>
              <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                Manage Departments
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-lg">
                Define your structure and assign talent to specialized units.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setActiveTab('directory')}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'directory' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Directory
                </button>
                <button
                  onClick={() => setActiveTab('hierarchy')}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'hierarchy' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  Full Org Tree
                </button>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* LEFT COLUMN: Controls & Directory */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 space-y-6 lg:sticky lg:top-8"
          >
            {/* Quick Actions Card */}
            <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl p-6 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-white dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Plus size={14} className="text-blue-500" /> New Department
              </h3>
              <DepartmentForm onSubmit={handleCreate} />
            </div>

            {/* Directory Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[600px]">
              <div className="p-5 border-b border-slate-50 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 dark:text-slate-200 tracking-tight">Department Directory</h3>
                  <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md text-slate-500">
                    {filteredDepts.length} TOTAL
                  </span>
                </div>

                {/* Search Bar */}
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="overflow-y-auto p-2 custom-scrollbar">
                {isLoading ? (
                  <div className="p-10 flex flex-col items-center justify-center gap-3">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                    <span className="text-xs font-bold text-slate-400 animate-pulse uppercase tracking-widest">Syncing...</span>
                  </div>
                ) : filteredDepts.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <Search className="w-8 h-8 text-slate-200 dark:text-slate-800 mx-auto" />
                    <p className="text-sm text-slate-400 font-medium">No matches found</p>
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {filteredDepts.map((d) => (
                      <motion.li key={d.department_id} layout>
                        <button
                          onClick={() => setSelected(d.department_id)}
                          className={`w-full group flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 relative
                            ${selected === d.department_id
                              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40 translate-x-1'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg transition-colors ${selected === d.department_id ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
                              <Layers size={14} className={selected === d.department_id ? 'text-white' : 'text-blue-500'} />
                            </div>
                            <div className="text-left">
                              <span className="font-bold text-sm tracking-tight block">{d.name}</span>
                              {d.budget_limit && (
                                <span className={`text-[9px] font-black uppercase tracking-widest ${selected === d.department_id ? 'text-blue-100/70' : 'text-emerald-600 dark:text-emerald-500/70'}`}>
                                  Budget: {parseFloat(d.budget_limit).toLocaleString()} ETB
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <div
                              onClick={(e) => handleDelete(e, d.department_id)}
                              className={`p-2 rounded-lg transition-all ${selected === d.department_id
                                  ? 'hover:bg-red-500/20 text-blue-100 hover:text-white'
                                  : 'opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
                                }`}
                            >
                              <Trash2 size={14} />
                            </div>
                            <ArrowRight size={14} className={`transition-transform duration-300 ${selected === d.department_id ? 'rotate-0' : '-rotate-45 opacity-0 group-hover:opacity-100'}`} />
                          </div>
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Workspace */}
          <motion.div
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`lg:col-span-8 ${activeTab === 'directory' ? 'min-h-[700px]' : 'w-full'}`}
          >
            <AnimatePresence mode="wait">
              {activeTab === 'hierarchy' ? (
                <motion.div
                  key="hierarchy-view"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <OrgStructure />
                </motion.div>
              ) : selected ? (
                <motion.div
                  key={selected}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl shadow-slate-200/60 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden h-full"
                >
                  <JobsList departmentId={selected} />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] bg-white/30 dark:bg-slate-900/20 backdrop-blur-sm p-12 text-center"
                >
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-10 animate-pulse"></div>
                    <div className="relative p-8 bg-white dark:bg-slate-800 rounded-full shadow-2xl border border-slate-50 dark:border-slate-700">
                      <LayoutGrid className="w-16 h-16 text-blue-500" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">Select a Workspace</h3>
                  <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                    Choose a department from the directory to view active roles, manage members, and track department-specific metrics.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <MessageModal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setToDeleteDept(null); }}
        title="Confirm Deletion"
      >
        <div className="p-2">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center mb-4">
            <Trash2 size={24} />
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Delete Department?</h4>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-8">
            This will permanently remove the department and disconnect all associated job roles. This action is irreversible.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1 justify-center"
              onClick={() => { setShowDeleteModal(false); setToDeleteDept(null); }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1 justify-center bg-red-600 hover:bg-red-700 shadow-lg shadow-red-500/20"
              onClick={confirmDelete}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </MessageModal>
    </div>
  );
}