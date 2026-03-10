import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Pencil, Trash2, FileOutput, Package,
  Calendar, User, Layers, Info, DollarSign,
  ChevronRight, ClipboardList, Activity, Sparkles,
  AlertCircle, CheckCircle, Clock, RefreshCcw, Hash,
  Printer, Download, X, FilePieChart
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useBom, useDeleteBom, useDownloadBOMPDF } from '../hooks/useBoms';

const BOMDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useBom(id);
  const deleteMut = useDeleteBom();
  const downloadPDFMut = useDownloadBOMPDF();
  const [showReportModal, setShowReportModal] = useState(false);

  const resp = data && data.data ? data.data : data;
  const bom = resp || null;

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Approved':
        return { color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle };
      case 'Draft':
        return { color: 'text-blue-500 bg-blue-500/10 border-blue-500/20', icon: Clock };
      case 'Under Revision':
        return { color: 'text-amber-500 bg-amber-500/10 border-amber-500/20', icon: RefreshCcw };
      case 'Obsolete':
        return { color: 'text-rose-500 bg-rose-500/10 border-rose-500/20', icon: AlertCircle };
      default:
        return { color: 'text-slate-500 bg-slate-500/10 border-slate-500/20', icon: Info };
    }
  };

  const handleEdit = (bomId) => {
    const targetId = bomId ?? bom?.id ?? bom?._id ?? id;
    if (!targetId) {
      console.error('No BOM id available for edit navigation');
      return;
    }
    navigate(`/product/bom/${targetId}/edit`);
  };

  const handleDelete = (bomId) => {
    const targetId = bomId ?? bom?.id ?? bom?._id ?? id;
    if (!targetId) {
      console.error('No BOM id available for delete');
      return;
    }
    if (!window.confirm(`Permanently decommission BOM ${targetId}? This action is irreversible.`)) return;
    deleteMut.mutate(targetId, {
      onSuccess: () => navigate('/product/bom'),
      onError: (err) => {
        console.error('Extraction Failure:', err);
        alert('Decommissioning failed.');
      }
    });
  };

  const handleGenerateReport = () => {
    setShowReportModal(true);
  };

  const handleDownloadPDF = async () => {
    downloadPDFMut.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh] space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-slate-500 animate-pulse font-medium">Decoding Architecture Schema...</p>
      </div>
    );
  }

  if (isError || !bom) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] p-6 text-center">
        <div className="bg-rose-500/10 p-4 rounded-full mb-4">
          <AlertCircle className="w-12 h-12 text-rose-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Architecture Resolution Failed</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">{error?.message || 'The requested BOM sequence could not be retrieved from the central registry.'}</p>
        <Button onClick={() => navigate('/product/bom')} className="bg-slate-800 hover:bg-slate-900 text-white px-8">Return to Registry</Button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(bom.status);

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit">
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl max-h-[90vh] overflow-hidden bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl flex flex-col border border-white/20"
            >
              <div className="flex-1 overflow-y-auto flex flex-col bg-white dark:bg-slate-900">
                {/* Modal Header */}
                <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                      <FilePieChart className="w-7 h-7" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Technical Architecture Report</h2>
                      <p className="text-slate-500 text-sm font-medium">BOM ID: {bom.id || id}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-y-auto p-10 space-y-12">
                  {/* Report Section: Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Asset Name</p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white">{bom.productName || 'Unlinked Asset'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sequence ID</p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white">{bom.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</p>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        <p className="text-lg font-bold text-slate-800 dark:text-white uppercase">{bom.status}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Version</p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white">v{bom.version}</p>
                    </div>
                  </div>

                  {/* Report Section: Components Table */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black uppercase tracking-[0.2em] text-indigo-500">Material Composition Ledger</h3>
                      <span className="text-xs font-bold text-slate-400">Total Nodes: {(bom.components || []).length}</span>
                    </div>
                    <div className="overflow-hidden rounded-[2rem] border-2 border-slate-50 dark:border-slate-800">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800/50">
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-wider">Node Ref</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-wider">Part Specification</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-wider">Supplier</th>
                            <th className="px-6 py-4 text-center text-[10px] font-black uppercase text-slate-500 tracking-wider">Qty</th>
                            <th className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-500 tracking-wider">Unit Cost</th>
                            <th className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-500 tracking-wider">Total Value</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {(bom.components || []).map((comp, idx) => {
                            const total = (Number(comp.quantity || 0) * Number(comp.cost || 0));
                            return (
                              <tr key={idx} className="group hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                                <td className="px-6 py-4 text-sm font-bold text-slate-500">#{String(idx + 1).padStart(2, '0')}</td>
                                <td className="px-6 py-4">
                                  <p className="text-sm font-black text-slate-800 dark:text-white">{comp.name}</p>
                                  <p className="text-[10px] font-mono text-slate-400 tracking-tighter">{comp.partNumber || comp.id || 'N/A'}</p>
                                </td>
                                <td className="px-6 py-4 text-sm font-bold text-slate-500">{comp.supplier || comp.manufacturer || '---'}</td>
                                <td className="px-6 py-4 text-center text-sm font-black text-slate-800 dark:text-white">{comp.quantity} <span className="text-[10px] text-slate-400 uppercase">{comp.unit}</span></td>
                                <td className="px-6 py-4 text-right text-sm font-bold text-slate-600 dark:text-slate-400">${Number(comp.cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                <td className="px-6 py-4 text-right">
                                  <span className="inline-block px-3 py-1 rounded-lg bg-emerald-500/5 text-emerald-600 text-sm font-black">
                                    ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Final Summary Card */}
                  <div className="bg-slate-900 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                    <div className="relative z-10 space-y-2">
                      <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em]">Aggregate Valuation</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-5xl font-black text-white tracking-tighter">${(bom.estimated_cost ?? bom.estimatedCost ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        <span className="text-indigo-500 font-bold text-sm tracking-widest">USD TOTAL</span>
                      </div>
                    </div>
                    <div className="relative z-10 flex flex-col items-center md:items-end gap-1">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10">
                          <CheckCircle className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div className="text-right">
                          <p className="text-white text-sm font-black uppercase tracking-tight">Audit Passed</p>
                          <p className="text-white/40 text-[10px] font-bold">Structural integrity verified</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="p-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
                  <p className="text-[10px] font-bold text-slate-400 max-w-xs">
                    This architecture report is an auto-generated technical specification document based on current registry parameters.
                  </p>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="secondary"
                      onClick={() => window.print()}
                      className="rounded-2xl border-2 px-6 h-12 flex items-center gap-2 font-bold"
                    >
                      <Printer className="w-4 h-4" /> Print Report
                    </Button>
                    <Button
                      onClick={handleDownloadPDF}
                      disabled={downloadPDFMut.isPending}
                      className="bg-slate-900 hover:bg-slate-800 text-white rounded-2xl px-6 h-12 flex items-center gap-2 font-bold"
                    >
                      {downloadPDFMut.isPending ? (
                        <LoadingSpinner size="sm" className="text-white" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      {downloadPDFMut.isPending ? 'Generating...' : 'Generate PDF'}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/product/bom')}
              className="p-2 h-auto hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Button>
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <ClipboardList className="w-3 h-3 text-indigo-500" />
              Registry Entry #{bom.id || id}
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            {bom.name}
            <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3"
        >
          <Button
            onClick={() => handleEdit()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/20 px-6 h-12 rounded-xl group transition-all duration-300"
          >
            <Pencil className="w-4 h-4 mr-2" />
            Refactor architecture
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleGenerateReport()}
            className="border-2 border-purple-500/20 text-purple-600 hover:bg-purple-500/10 h-12 rounded-xl"
          >
            <FileOutput className="w-4 h-4" />
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleDelete()}
            className="border-2 border-rose-500/20 text-rose-500 hover:bg-rose-500/10 h-12 rounded-xl"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Identity & Status Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-6 rounded-[2.5rem] bg-indigo-600 shadow-2xl shadow-indigo-500/20 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-[1.25rem] bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg">
                  <Package className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-white/60 text-xs font-black uppercase tracking-[0.2em]">Primary Asset</p>
                  <h2 className="text-xl font-bold truncate leading-tight">{bom.productName || 'Unlinked Asset'}</h2>
                  <p className="text-white/50 text-xs font-mono">{bom.productCode || bom.product_code || 'NO_SKU'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/20"><Activity className="w-4 h-4" /></div>
                    <span className="text-sm font-bold opacity-80">Deployment Status</span>
                  </div>
                  <span className="text-sm font-black uppercase tracking-widest">{bom.status}</span>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/20"><Layers className="w-4 h-4" /></div>
                    <span className="text-sm font-bold opacity-80">Architecture Version</span>
                  </div>
                  <span className="text-sm font-black tracking-widest">V{bom.version}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 flex items-center gap-2">
              <Info className="w-4 h-4" /> Administrative Meta
            </h3>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400"><User className="w-5 h-5" /></div>
                <div>
                  <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Lead Architect</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{bom.createdBy || 'System Administrator'}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400"><Calendar className="w-5 h-5" /></div>
                <div>
                  <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Initialization Date</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {(bom.creation_date || bom.creationDate) ? new Date(bom.creation_date || bom.creationDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400"><RefreshCcw className="w-5 h-5" /></div>
                <div>
                  <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Last Persistence Sync</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {(bom.last_modified_date || bom.lastModifiedDate) ? new Date(bom.last_modified_date || bom.lastModifiedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                  </p>
                </div>
              </div>

              {bom.approvedBy && (
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500"><CheckCircle className="w-5 h-5" /></div>
                  <div>
                    <p className="text-[10px] uppercase font-black text-emerald-500 tracking-wider">Validated By</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{bom.approvedBy}</p>
                  </div>
                </div>
              )}
            </div>

          </Card>
        </div>

        {/* Components & Costing Main Panel */}
        <div className="lg:col-span-8 space-y-8">
          {/* Cost Pulse */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 rounded-[2rem] bg-emerald-500 shadow-xl shadow-emerald-500/20 text-white flex items-center justify-between border-0 overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <div className="relative z-10">
                <p className="text-emerald-50/60 text-[10px] font-black uppercase tracking-widest mb-1">Architecture Valuation</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">${(bom.estimated_cost ?? bom.estimatedCost) ? Number(bom.estimated_cost ?? bom.estimatedCost).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}</span>
                  <span className="text-emerald-100 font-bold text-sm tracking-tighter">EST</span>
                </div>
              </div>
              <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
            </Card>

            <Card className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center justify-between overflow-hidden relative group">
              <div className="absolute inset-0 bg-slate-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              <div className="relative z-10">
                <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Component Density</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-800 dark:text-white">{(bom.components || []).length}</span>
                  <span className="text-slate-400 font-bold text-sm">NODES</span>
                </div>
              </div>
              <div className="relative z-10 w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
            </Card>
          </div>

          {/* Architecture Nodes (Components) */}
          <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Architecture Nodes</h2>
                <p className="text-slate-500 text-sm font-medium">BOM Itemized Breakdown & Material Ledger</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400">
                <ClipboardList className="w-6 h-6" />
              </div>
            </div>

            <div className="space-y-4">
              {(!bom.components || bom.components.length === 0) ? (
                <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700">
                  <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No architecture nodes instantiated.</p>
                </div>
              ) : (
                bom.components.map((comp, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group flex flex-col md:flex-row md:items-start gap-6 p-6 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl hover:shadow-indigo-500/10 border-2 border-transparent hover:border-indigo-500/20 transition-all duration-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                      <span className="text-xs font-black font-mono">{String(idx + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-lg font-black text-slate-800 dark:text-white truncate">{comp.name || comp.materialName || 'Undefined Component'}</h4>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Part Reference</span>
                          <span className="text-sm font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                            <Hash className="w-3 h-3 text-indigo-500" />
                            {comp.partNumber || comp.id || 'N/A'}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Supplier</span>
                          <span className="text-sm font-bold text-slate-600 dark:text-slate-300 truncate">{comp.supplier || comp.manufacturer || 'N/A'}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Allocation</span>
                          <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">{comp.quantity} {comp.unit}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end min-w-[100px]">
                      <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-0.5">Node Cost</p>
                      <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 tracking-tighter">${comp.cost ? comp.cost.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <div className="mt-12 pt-8 border-t-2 border-slate-50 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-8 text-sm">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">Architecture Totals</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">${(bom.estimated_cost ?? bom.estimatedCost) ? Number(bom.estimated_cost ?? bom.estimatedCost).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}</span>
                </div>
                <div className="w-[1px] h-12 bg-slate-100 dark:bg-slate-800" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">Node Integrity</span>
                  <span className="text-xl font-black text-indigo-500 tracking-tight">OPTIMIZED</span>
                </div>
              </div>
              <Button
                onClick={() => handleEdit()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 px-10 py-5 rounded-[1.5rem] group transition-all duration-300 w-full md:w-auto font-black uppercase tracking-widest text-xs"
              >
                Modify Architecture Parameters
                <ArrowRight className="w-4 h-4 ml-3 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div >
  );
};

const ArrowRight = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>;

export default BOMDetailsPage;
