import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  CheckCircle, XCircle, RefreshCcw, Eye, Clock, User,
  LayoutGrid, MessageSquare, ArrowLeft, ShieldCheck,
  Scale, FileSearch, Sparkles, Filter, ChevronRight,
  ClipboardCheck, MoreHorizontal, AlertCircle, Box 
} from 'lucide-react';

import { useDesignsList, useUpdateDesignStatus } from '../hooks/useDesigns';

const approvalStatuses = [
  { value: '', label: 'All Lifecycle Stages' },
  { value: 'Pending', label: 'Pending Review' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Revision Needed', label: 'Revision Needed' },
];

const DesignApprovalPage = () => {
  const navigate = useNavigate();
  const { data: designsForApproval = [], isLoading, error, refetch } = useDesignsList();
  const [filterStatus, setFilterStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDesign, setCurrentDesign] = useState(null);
  const [reviewerNote, setReviewerNote] = useState('');
  const [actionType, setActionType] = useState('');

  const updateStatusMutation = useUpdateDesignStatus();

  const designs = Array.isArray(designsForApproval) ? designsForApproval : (designsForApproval && designsForApproval.data) ? designsForApproval.data : [];

  const normalizedDesigns = useMemo(() => designs.map((d) => {
    const imageUrls = Array.isArray(d.image_urls) ? d.image_urls : (d.image_urls ? [d.image_urls] : []);
    const reviewerNotesRaw = Array.isArray(d.reviewer_notes) ? d.reviewer_notes : (d.reviewer_notes ? [d.reviewer_notes] : []);

    const reviewerNotes = reviewerNotesRaw.map((r) => ({
      user: r?.reviewer_name || r?.reviewer_id || 'Unknown Auditor',
      date: r?.created_at ? r.created_at.split('T')[0] : (r?.date || ''),
      note: r?.note || '',
      statusChange: r?.statusChange || '',
    }));

    return {
      id: d.id || d.design_id,
      name: d.design_name || d.name || 'Untitled Blueprint',
      description: d.description || 'No vision documentation provided.',
      previewMedia: (imageUrls && imageUrls.length > 0) ? imageUrls[0] : (d.image_url || null),
      image_urls: imageUrls,
      uploadedBy: d.created_by || d.company_id || 'Internal System',
      uploadDate: d.created_at ? d.created_at.split('T')[0] : (d.updated_at ? d.updated_at.split('T')[0] : 'N/A'),
      status: d.status || 'Draft',
      tags: Array.isArray(d.tags) ? d.tags : (d.tags ? [d.tags] : []),
      reviewerNotes: reviewerNotes,
      associatedEntity: d.productName || d.product_name || d.productId || d.product_id || d.associatedEntity || 'Global Scope',
      raw: d,
    };
  }), [designs]);

  const filteredDesigns = useMemo(() => {
    let currentDesigns = [...normalizedDesigns];
    if (filterStatus) {
      currentDesigns = currentDesigns.filter(design => design.status === filterStatus);
    }
    return currentDesigns.sort((a, b) => {
      if (a.status === 'Pending' && b.status !== 'Pending') return -1;
      if (a.status !== 'Pending' && b.status === 'Pending') return 1;
      return new Date(b.uploadDate) - new Date(a.uploadDate);
    });
  }, [normalizedDesigns, filterStatus]);

  const updateDesignStatus = useCallback((designId, newStatus, note = '') => {
    updateStatusMutation.mutate({ id: designId, status: newStatus, note });
  }, [updateStatusMutation]);

  const handleActionClick = (design, type) => {
    setCurrentDesign(design);
    setActionType(type);
    setReviewerNote('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = () => {
    if (currentDesign) {
      updateDesignStatus(currentDesign.id, actionType === 'reject' ? 'Rejected' : 'Revision Needed', reviewerNote);
      setIsModalOpen(false);
      setCurrentDesign(null);
      setReviewerNote('');
      setActionType('');
    }
  };

  const handleApprove = (designId) => {
    updateDesignStatus(designId, 'Approved', 'Verified and committed to baseline.');
  };

  if (isLoading && normalizedDesigns.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit italic-none">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <ShieldCheck className="w-3 h-3 text-indigo-500" />
              Quality Assurance Protocol
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            Design Verification
            <Scale className="w-6 h-6 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Peer review and architectural validation workflow for design assets.</p>
        </motion.div>

        <div className="flex items-center gap-4">
          <Button
            onClick={() => refetch()}
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800 shadow-xl px-8 h-12 rounded-xl group transition-all duration-300 font-black uppercase tracking-widest text-xs"
          >
            <RefreshCcw className="w-4 h-4 mr-2 text-indigo-500 group-hover:rotate-180 transition-transform duration-500" />
            Refresh Queue
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start italic-none">
        {/* Filter Panel */}
        <div className="lg:col-span-12">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-slate-500/5 pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-end gap-6">
              <div className="w-72">
                <Select
                  label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Lifecycle Filter</span>}
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  options={approvalStatuses}
                  className="rounded-xl border-2 shadow-sm"
                />
              </div>
              <div className="flex-1 text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Pending Adjudication</p>
                <span className="text-3xl font-black text-indigo-600">{filteredDesigns.filter(d => d.status === 'Pending').length}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Actionable Table */}
        <div className="lg:col-span-12">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-10 px-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                  <FileSearch className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Audit Ledger</h2>
                  <p className="text-slate-400 text-sm font-medium">{filteredDesigns.length} records in current workspace</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar italic-none">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b-2 border-slate-100 dark:border-slate-800">
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Architectural Construct</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Visual Capture</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Origin & Timestamp</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Bound Resource</th>
                    <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDesigns.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-24 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <ClipboardCheck className="w-16 h-16 text-slate-100 dark:text-slate-800 mb-4" />
                          <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Clear Horizon</p>
                          <p className="text-slate-300 text-xs italic mt-2">All assets have been successfully adjudicated.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredDesigns.map((design, idx) => (
                      <motion.tr
                        key={design.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all duration-300"
                      >
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1 leading-none">{design.id}</span>
                            <span className="text-sm font-black text-slate-900 dark:text-white leading-tight mb-1">{design.name}</span>
                            {design.reviewerNotes.length > 0 && (
                              <div className="mt-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-2">
                                <MessageSquare className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                                <span className="text-[10px] text-amber-600 font-bold italic line-clamp-2">
                                  "{design.reviewerNotes[design.reviewerNotes.length - 1].note}"
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="w-20 h-14 rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 group-hover:scale-105 transition-transform duration-300">
                            {design.previewMedia ? (
                              <img src={design.previewMedia} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-200"><Box className="w-6 h-6" /></div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2 mb-1">
                              <User className="w-3.5 h-3.5 text-slate-300" />
                              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{design.uploadedBy}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-slate-300" />
                              <span className="text-[10px] font-black uppercase text-slate-400 italic">{design.uploadDate}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] rounded-full ring-1 shadow-sm ${design.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/30' :
                              design.status === 'Pending' ? 'bg-amber-500/10 text-amber-600 ring-amber-500/30' :
                                design.status === 'Revision Needed' ? 'bg-orange-500/10 text-orange-600 ring-orange-500/30' :
                                  'bg-rose-500/10 text-rose-600 ring-rose-500/30' // Rejected
                            }`}>
                            {design.status}
                          </span>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                            <LayoutGrid className="w-4 h-4 text-slate-300" />
                            {design.associatedEntity}
                          </div>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => navigate(`/product/design-library/design-approval/${design.id}`)}
                              className="w-10 h-10 p-0 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 hover:bg-white dark:hover:bg-slate-700 shadow-sm"
                              title="Inspect Architecture"
                            >
                              <Eye className="w-4 h-4 text-indigo-500" />
                            </Button>

                            {(design.status === 'Pending' || design.status === 'Revision Needed') && (
                              <div className="flex items-center gap-2 px-2 py-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleApprove(design.id)}
                                  className="w-9 h-9 p-0 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white border-0 transition-all"
                                  title="Commit to Production"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleActionClick(design, 'revise')}
                                  className="w-9 h-9 p-0 rounded-lg bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white border-0 transition-all"
                                  title="Request Correction"
                                >
                                  <RefreshCcw className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleActionClick(design, 'reject')}
                                  className="w-9 h-9 p-0 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border-0 transition-all"
                                  title="Decline Permanently"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* Audit Note Modal */}
      <ModalWithForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${actionType === 'reject' ? 'bg-rose-500/10 text-rose-600' : 'bg-orange-500/10 text-orange-600'}`}>
              {actionType === 'reject' ? <XCircle className="w-5 h-5" /> : <RefreshCcw className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Adjudication Statement</p>
              <h3 className="text-xl font-black text-slate-900 dark:text-white whitespace-nowrap">
                {actionType === 'reject' ? 'Decline Record' : 'Request Revision'}
              </h3>
            </div>
          </div>
        }
      >
        <div className="p-2 space-y-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 overflow-hidden border border-slate-100 dark:border-slate-800">
                {currentDesign?.previewMedia ? <img src={currentDesign.previewMedia} className="w-full h-full object-cover" /> : <Box className="w-5 h-5 text-slate-200 m-auto" />}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-indigo-500">{currentDesign?.id}</span>
                <span className="text-xs font-black text-slate-900 dark:text-white">{currentDesign?.name}</span>
              </div>
            </div>
          </div>

          <Input
            label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Reviewer's Formal Notes</span>}
            type="textarea"
            value={reviewerNote}
            onChange={(e) => setReviewerNote(e.target.value)}
            placeholder={`Document the logical basis for ${actionType === 'reject' ? 'rejection' : 'revision'}...`}
            className="rounded-3xl border-2 min-h-[150px] font-medium italic-none"
            required
          />

          <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-500/5 ring-1 ring-amber-500/20 text-amber-600">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed text-right">
              This statement will be permanently bound to the architectural record.
            </p>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-[10px]">Cancel Action</Button>
            <Button
              onClick={handleModalSubmit}
              disabled={!reviewerNote.trim()}
              className={`h-12 px-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl ${actionType === 'reject' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20' : 'bg-orange-600 hover:bg-orange-700 shadow-orange-500/20'
                } text-white`}
            >
              Commit Adjudication
            </Button>
          </div>
        </div>
      </ModalWithForm>
    </div>
  );
};

export default DesignApprovalPage;