import React, { useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  ArrowLeft, CheckCircle, XCircle, RefreshCcw, User, Clock,
  MessageSquare, LayoutGrid, FileText, Image as ImageIcon,
  Box, Sparkles, ShieldCheck, Scale, Info, Activity,
  ChevronRight, ArrowUpRight, Palette, Layers, Boxes, Ruler
} from 'lucide-react';
import ARModelViewer from '../../../components/ui/ARViewer';
import { useDesign, useUpdateDesignStatus } from '../hooks/useDesigns';

const DesignApprovalDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewerNote, setReviewerNote] = useState('');
  const [actionType, setActionType] = useState('');

  const { data: designQuery, isLoading, error, refetch } = useDesign(id);
  const updateStatusMutation = useUpdateDesignStatus();

  const design = useMemo(() => {
    if (!designQuery) return null;
    const raw = designQuery.data || designQuery;

    // Normalize properties for consistent UI access
    const imageUrls = Array.isArray(raw.image_urls) ? raw.image_urls : (raw.image_urls ? [raw.image_urls] : []);
    const reviewerNotesRaw = Array.isArray(raw.reviewer_notes) ? raw.reviewer_notes : (raw.reviewer_notes ? [raw.reviewer_notes] : []);

    const reviewerNotes = reviewerNotesRaw.map((r) => ({
      user: r?.reviewer_name || r?.reviewer_id || 'Security Auditor',
      date: r?.created_at ? r.created_at.split('T')[0] : (r?.date || 'N/A'),
      note: r?.note || '',
      statusChange: r?.statusChange || '',
    }));

    return {
      ...raw,
      id: raw.id || raw.design_id || id,
      name: raw.design_name || raw.name || 'Untitled Blueprint',
      description: raw.description || raw.design_description || 'No vision documentation recorded.',
      previewMedia: (imageUrls && imageUrls.length > 0) ? imageUrls[0] : (raw.image_url || null),
      uploadedBy: raw.created_by || raw.company_id || 'Internal System',
      uploadDate: raw.created_at ? raw.created_at.split('T')[0] : (raw.updated_at ? raw.updated_at.split('T')[0] : 'N/A'),
      status: raw.status || 'Draft',
      reviewerNotes: reviewerNotes,
      associatedEntity: raw.productName || raw.product_name || raw.productId || raw.product_id || raw.associatedEntity || 'Universal Scope',
      arModelSrc: raw.ar_glb_url || raw.arModelSrc || raw.ar_model || null,
      arModelIosSrc: raw.ar_usdz_url || raw.arModelIosSrc || raw.ar_model_ios || null,
      sourceFileUrl: raw.source_file_url || raw.source_file || null,
    };
  }, [designQuery, id]);

  const updateDesignStatus = useCallback((designId, newStatus, note = '') => {
    updateStatusMutation.mutate({ id: designId, status: newStatus, note });
  }, [updateStatusMutation]);

  const handleActionClick = (designToUpdate, type) => {
    setActionType(type);
    setReviewerNote('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = () => {
    if (design) {
      updateDesignStatus(design.id, actionType === 'reject' ? 'Rejected' : 'Revision Needed', reviewerNote);
      setIsModalOpen(false);
      setReviewerNote('');
      setActionType('');
    }
  };

  const handleApprove = (designId) => {
    updateDesignStatus(designId, 'Approved', 'Validated and committed to design baseline.');
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center p-8 font-outfit"><LoadingSpinner size="lg" /></div>;

  if (error || !design) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit italic-none">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-3xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-6">
            <Info className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Adjudication Error</h1>
          <p className="text-slate-500 font-medium mb-8">
            {error?.message || 'The architectural record is unreachable for audit.'}
          </p>
          <Button onClick={() => navigate('/product/design-library/design-approval')} className="w-full h-12 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-xs">
            <ArrowLeft className="w-4 h-4 mr-2" /> Return to Queue
          </Button>
        </div>
      </div>
    );
  }

  const isActionable = design.status === 'Pending' || design.status === 'Revision Needed';

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit italic-none">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            <button onClick={() => navigate('/product/design-library/design-approval')} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-500 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <ShieldCheck className="w-3 h-3 text-indigo-500" />
              Critical Review
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            {design.name}
            <Scale className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Construct ID: <span className="font-black text-indigo-500 not-italic">{design.id}</span></p>
        </motion.div>

        <AnimatePresence>
          {isActionable && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3 p-2 bg-white dark:bg-slate-950 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800">
              <Button onClick={() => handleApprove(design.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[10px] rounded-xl h-10 px-6">
                <CheckCircle className="w-3.5 h-3.5 mr-2" /> Commit
              </Button>
              <Button onClick={() => handleActionClick(design, 'revise')} className="bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[10px] rounded-xl h-10 px-6">
                <RefreshCcw className="w-3.5 h-3.5 mr-2" /> Revise
              </Button>
              <Button onClick={() => handleActionClick(design, 'reject')} className="bg-rose-600 hover:bg-rose-700 text-white font-black uppercase tracking-widest text-[10px] rounded-xl h-10 px-6">
                <XCircle className="w-3.5 h-3.5 mr-2" /> Decline
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start italic-none">
        {/* Left Column: Visual Audit */}
        <div className="lg:col-span-12 xl:col-span-4 space-y-8">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-slate-500/5 pointer-events-none" />
            {design.previewMedia && (
              <>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3 relative z-10">
                  <ImageIcon className="w-5 h-5 text-indigo-500" />
                  Structural Snapshot
                </h2>

                <div className="rounded-[2rem] overflow-hidden border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 relative group">
                  <img src={design.previewMedia} alt="" className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
              </>
            )}

            {/* Source Asset Download */}
            {design.sourceFileUrl && (
              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                  <Box className="w-4 h-4 text-indigo-500" />
                  Source Master
                </h3>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                      <Box className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-900 dark:text-white truncate max-w-[150px]">
                        {design.sourceFileUrl.split('/').pop()}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Original Asset</span>
                    </div>
                  </div>
                  <a
                    href={design.sourceFileUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-opacity"
                  >
                    Download
                  </a>
                </div>
              </div>
            )}

            {design.arModelSrc && (
              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                  <Boxes className="w-4 h-4 text-indigo-500" />
                  Interactive Holography
                </h3>
                <div className="rounded-2xl overflow-hidden bg-slate-900 h-24 mb-4 ring-1 ring-white/10">
                  <ARModelViewer src={design.arModelSrc} iosSrc={design.arModelIosSrc} alt="" />
                </div>
                <p className="text-[10px] text-slate-400 font-bold italic leading-relaxed text-center">
                  Engage spatial simulation via localized AR anchors.
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Record & History */}
        <div className="lg:col-span-12 xl:col-span-8 space-y-8 italic-none">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-8 px-2">
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <LayoutGrid className="w-5 h-5 text-indigo-500" />
                Record Integrity
              </h2>
              <div className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full ring-1 ${design.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                design.status === 'Pending' ? 'bg-amber-500/10 text-amber-600 ring-amber-500/20' :
                  design.status === 'Revision Needed' ? 'bg-orange-500/10 text-orange-600 ring-orange-500/20' :
                    'bg-rose-500/10 text-rose-600 ring-rose-500/20'
                }`}>
                {design.status}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Construct Name</p>
                    <span className="text-sm font-black text-slate-700 dark:text-white">{design.name}</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vault Origin</p>
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-slate-300" />
                      <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{design.uploadedBy}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Associated Resource</p>
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-900">
                    <Box className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-black text-slate-700 dark:text-white">{design.associatedEntity}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vision Statement</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed italic pr-4">
                    {design.description}
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="p-6 rounded-[2.5rem] bg-indigo-500/5 border-2 border-indigo-500/10">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 mb-6 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Auditor Ledger
                  </h3>
                  <div className="space-y-6 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                    {design.reviewerNotes && design.reviewerNotes.length > 0 ? (
                      design.reviewerNotes.slice().reverse().map((note, idx) => (
                        <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }} className="relative pl-6 border-l-2 border-indigo-200 dark:border-indigo-800 pb-2">
                          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-indigo-500" />
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-black text-slate-900 dark:text-white">{note.user}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase italic">{note.date}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium italic mb-2 leading-relaxed">"{note.note}"</p>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-black text-slate-300 uppercase">Outcome:</span>
                            <span className={`text-[9px] font-black uppercase tracking-widest ${note.statusChange === 'Approved' ? 'text-emerald-500' :
                              note.statusChange === 'Rejected' ? 'text-rose-500' :
                                'text-orange-500'
                              }`}>{note.statusChange}</span>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="py-8 text-center text-slate-300 text-[10px] font-bold uppercase tracking-widest italic opacity-40">
                        Baseline Synchronization Pending Audit
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Logistics Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl flex flex-col items-center text-center">
              <Clock className="w-6 h-6 text-slate-300 mb-3" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Last Sync</span>
              <span className="text-xs font-black text-slate-900 dark:text-white">{design.uploadDate}</span>
            </div>
            <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl flex flex-col items-center text-center">
              <Activity className="w-6 h-6 text-slate-300 mb-3" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Mutation Ref</span>
              <span className="text-xs font-black text-slate-900 dark:text-white">{design.version || '1.0.0'}</span>
            </div>
            <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl flex flex-col items-center text-center">
              <ShieldCheck className="w-6 h-6 text-emerald-500 mb-3" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Integrity Status</span>
              <span className="text-xs font-black uppercase text-emerald-600">Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Adjudication Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${actionType === 'reject' ? 'bg-rose-500/10 text-rose-600' : 'bg-orange-500/10 text-orange-600'
                    }`}>
                    {actionType === 'reject' ? <XCircle className="w-6 h-6" /> : <RefreshCcw className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      {actionType === 'reject' ? 'Decline Construction' : 'Request Modifications'}
                    </h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Formal Statement</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                      Auditor Technical Notes
                    </label>
                    <textarea
                      value={reviewerNote}
                      onChange={(e) => setReviewerNote(e.target.value)}
                      placeholder={`Document the logical requirement for ${actionType === 'reject' ? 'rejection' : 'revision'}...`}
                      className="w-full h-32 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 focus:border-indigo-500 focus:ring-0 transition-all font-medium text-sm resize-none placeholder:text-slate-300 dark:placeholder:text-slate-600"
                      autoFocus
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-500/5 text-amber-600">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-right">
                      Permanently bound to record
                    </p>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      variant="secondary"
                      onClick={() => setIsModalOpen(false)}
                      className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Abandon
                    </Button>
                    <Button
                      onClick={handleModalSubmit}
                      disabled={!reviewerNote.trim()}
                      className={`h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] text-white shadow-xl transform active:scale-95 transition-all ${actionType === 'reject'
                        ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
                        : 'bg-orange-600 hover:bg-orange-700 shadow-orange-500/20'
                        }`}
                    >
                      Commit Audit
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DesignApprovalDetailsPage;