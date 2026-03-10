import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase, Plus, Trash2, Clock, MapPin,
  Loader2, Sparkles, AlertCircle, X, TrendingUp, ChevronRight
} from 'lucide-react';
import { useCreateJob, useDeleteJob, useJobs } from '../hooks/useDepartments';
import MessageModal from '../../../components/ui/MessageModal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import JobLevelsManager from './JobLevelsManager';

export default function JobsList({ departmentId }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [isExpanding, setIsExpanding] = useState(false);

  const createJob = useCreateJob();
  const deleteJob = useDeleteJob();
  const { data: jobsData, isLoading: jobsLoading } = useJobs(departmentId);
  const jobs = jobsData?.data || [];

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [toDeleteJob, setToDeleteJob] = useState(null);
  const [selectedJobForLevels, setSelectedJobForLevels] = useState(null);
  
  const selectedJob = jobs.find(j => (j.job_id || j.id) === selectedJobForLevels);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createJob.mutateAsync({
      departmentId,
      data: { title, description: desc }
    });

    setTitle('');
    setDesc('');
    setIsExpanding(false);
  };

  const handleDelete = (jobId) => {
    setToDeleteJob(jobId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!toDeleteJob) return setShowDeleteModal(false);
    await deleteJob.mutateAsync({ departmentId, jobId: toDeleteJob });
    setToDeleteJob(null);
    setShowDeleteModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 transition-colors duration-500">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Department Roles</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Active Openings</p>
          </div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
          <span className="text-xs font-black text-slate-600 dark:text-slate-400">{jobs.length} Total</span>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Create Position Button/Form */}
        <div className="relative">
          <AnimatePresence initial={false}>
            {!isExpanding ? (
              <motion.button
                layoutId="add-job-btn"
                onClick={() => setIsExpanding(true)}
                className="w-full py-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center gap-3 text-slate-400 hover:text-blue-500 hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all group"
              >
                <Plus size={18} className="group-hover:scale-110 transition-transform" />
                <span className="font-bold text-sm tracking-tight">Create a new position</span>
              </motion.button>
            ) : (
              <motion.div
                layoutId="add-job-btn"
                className="bg-slate-50 dark:bg-slate-800/50 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-xl"
              >
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <Sparkles className="text-blue-500" size={16} />
                    <span className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">New Role Configuration</span>
                  </div>
                  <button onClick={() => setIsExpanding(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  <Input
                    autoFocus
                    label="Internal Job Title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Senior Backend Engineer"
                    className="bg-white dark:bg-slate-800"
                  />
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Role Description</label>
                    <textarea
                      value={desc}
                      onChange={e => setDesc(e.target.value)}
                      placeholder="What are the core requirements?"
                      className="w-full bg-white dark:bg-slate-800 p-4 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none min-h-[100px]"
                    />
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <Button variant="ghost" onClick={() => setIsExpanding(false)}>Cancel</Button>
                    <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 shadow-blue-500/20">
                      Post Position
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Roles List */}
        <div className="space-y-4">
          {jobsLoading ? (
            <div className="space-y-4">
              {[1, 2].map(n => <div key={n} className="h-32 bg-slate-50 dark:bg-slate-800/50 animate-pulse rounded-2xl border border-slate-100 dark:border-slate-800" />)}
            </div>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job, index) => (
                <motion.div
                  key={job.job_id || job.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl hover:border-blue-500/50 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-none transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <h5 className="font-black text-slate-900 dark:text-white text-lg tracking-tight group-hover:text-blue-600 transition-colors">
                        {job.title}
                      </h5>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 max-w-xl">
                        {job.description || "No description provided for this role."}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(job.job_id || job.id)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-50 dark:border-slate-800 mt-4">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-500 rounded-lg">
                      <MapPin size={12} className="text-blue-500" /> Remote
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-500 rounded-lg">
                      <Clock size={12} className="text-amber-500" /> Full-time
                    </div>
                    
                    {/* Career Progression CTA */}
                    <button
                      onClick={() => setSelectedJobForLevels(job.job_id || job.id)}
                      className="ml-auto flex items-center gap-2 px-4 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-tighter rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                    >
                      <TrendingUp size={14} />
                      Career Path
                      <ChevronRight size={14} className="opacity-50" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      <MessageModal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setToDeleteJob(null); }}
        title="Remove Position"
      >
        <div className="space-y-6">
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Removing this position will hide it from the active database. This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} className="bg-red-600 text-white shadow-lg shadow-red-500/20 px-8">
              Confirm Delete
            </Button>
          </div>
        </div>
      </MessageModal>

      {/* Job Levels Manager Overlay */}
      <MessageModal
        isOpen={!!selectedJobForLevels}
        onClose={() => setSelectedJobForLevels(null)}
        title="Career Progression Framework"
        hideFooter
      >
        <div className="min-h-[500px]">
          {selectedJob && (
            <JobLevelsManager
              departmentId={departmentId}
              jobId={selectedJobForLevels}
              jobTitle={selectedJob.title}
            />
          )}
        </div>
      </MessageModal>
    </div>
  );
}