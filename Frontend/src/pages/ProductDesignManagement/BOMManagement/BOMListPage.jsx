import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusCircle, FileText, Search, Package, ArrowRight,
  Pencil, Trash2, FileOutput, Filter, Calendar,
  DollarSign, Hash, Layers, Sparkles, ChevronRight
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useBomsList, useDeleteBom, useDownloadBOMPDF } from '../hooks/useBoms';

const bomStatusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Under Revision', label: 'Under Revision' },
  { value: 'Obsolete', label: 'Obsolete' },
];

const BOMListPage = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useBomsList();
  const deleteMut = useDeleteBom();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const resp = data && data.data ? data.data : data;
  const boms = Array.isArray(resp) ? resp : (resp && resp.items ? resp.items : []);

  const normalizedBoms = useMemo(() => (boms || []).map(b => ({
    ...b,
    id: b.id ?? b.bom_id ?? b.bomId ?? b.bomid ?? null,
    productCode: b.productCode ?? b.product_code ?? b.product_code_name ?? b.product_sku ?? b.productSku ?? null,
    productName: b.productName || b.product_name || null,
  })), [boms]);

  const filteredBOMs = useMemo(() => {
    let currentBOMs = [...normalizedBoms];

    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      currentBOMs = currentBOMs.filter(bom =>
        (bom.name || '').toLowerCase().includes(lowerCaseSearch) ||
        (bom.productCode || '').toLowerCase().includes(lowerCaseSearch) ||
        String(bom.id || '').toLowerCase().includes(lowerCaseSearch)
      );
    }

    if (filterStatus) {
      currentBOMs = currentBOMs.filter(bom => bom.status === filterStatus);
    }

    return currentBOMs.sort((a, b) => new Date(b.lastModifiedDate) - new Date(a.lastModifiedDate));
  }, [normalizedBoms, searchTerm, filterStatus]);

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

  const downloadPDFMut = useDownloadBOMPDF();

  const handleEdit = (bomId) => navigate(`/product/bom/${bomId}/edit`);

  const handleDelete = (bomId) => {
    if (!window.confirm(`Permanently delete BOM ${bomId}?`)) return;
    deleteMut.mutate(bomId, {
      onError: (err) => {
        console.error('Extraction Failure:', err);
        alert('Delete failed.');
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-[60vh] space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-slate-500 animate-pulse font-medium">Loading BOM List...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] p-6 text-center">
        <div className="bg-rose-500/10 p-4 rounded-full mb-4">
          <AlertCircle className="w-12 h-12 text-rose-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Connection Failed</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">{error?.message || 'The BOM database is currently unreachable.'}</p>
        <Button onClick={() => window.location.reload()} className="bg-rose-600 hover:bg-rose-700 text-white px-8">Retry Connection</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 transition-all duration-500">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full" />
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            BOM <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">List</span>
            <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Product Parts & Costs</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Button
            onClick={() => navigate('/product/bom/new')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/20 px-6 py-6 rounded-2xl group transition-all duration-300 transform hover:-translate-y-1"
          >
            <PlusCircle className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
            Create New BOM
          </Button>
        </motion.div>
      </div>

      {/* Persistence Filters */}
      <Card className="mb-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-slate-800/50 shadow-2xl overflow-visible p-6 rounded-3xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6 lg:col-span-8 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by name, product code, or ID..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-slate-700 dark:text-slate-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="md:col-span-3 lg:col-span-2">
            <Select
              label="Status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={bomStatusOptions}
              className="rounded-2xl border-2"
            />
          </div>
          <div className="md:col-span-3 lg:col-span-2">
            <Button variant="secondary" className="w-full py-4 rounded-2xl border-2 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold flex items-center justify-center gap-2">
              <Filter className="w-4 h-4" />
              Advanced
            </Button>
          </div>
        </div>
      </Card>

      {/* Architecture Matrix */}
      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredBOMs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-slate-50 dark:bg-slate-900/30 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800"
            >
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold dark:text-white">No BOMs Found</h3>
              <p className="text-slate-500">No BOMs match your search.</p>
            </motion.div>
          ) : (
            filteredBOMs.map((bom, index) => {
              const statusConfig = getStatusConfig(bom.status);
              return (
                <motion.div
                  key={bom.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Card className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/50 transition-all duration-300 p-6 rounded-3xl shadow-lg hover:shadow-2xl overflow-hidden min-h-[140px] flex items-center">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-center">

                      {/* Identity Section */}
                      <div className="lg:col-span-4 flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform shadow-inner">
                          <Layers className="w-7 h-7" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white truncate group-hover:text-indigo-600 transition-colors">{bom.name}</h3>
                            <span className="text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">v{bom.version}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="text-sm font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                              <Package className="w-3.5 h-3.5 text-indigo-500" />
                              {bom.productName || 'Unlinked Asset'}
                            </span>
                            <span className="text-xs font-mono text-slate-400 dark:text-slate-500 flex items-center gap-1">
                              <Hash className="w-3 h-3" />
                              {bom.productCode || bom.id}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status & Timeline */}
                      <div className="lg:col-span-3 flex flex-col gap-2">
                        <div className={`px-4 py-1.5 rounded-xl border-2 flex items-center justify-center gap-2 w-fit text-sm font-black tracking-wide uppercase ${statusConfig.color}`}>
                          <div className={`w-2 h-2 rounded-full animate-pulse bg-current`} />
                          {bom.status}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          Last Update: {new Date(bom.last_modified_date || bom.lastModifiedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>

                      {/* Fiscal Section */}
                      <div className="lg:col-span-2">
                        <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter mb-1">Total Material Cost</p>
                        <div className="flex items-center gap-2">
                          <div className="p-1 px-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black text-xl tracking-tighter flex items-center gap-1">
                            <DollarSign className="w-5 h-5 -mt-0.5" />
                            {(bom.estimated_cost ?? bom.estimatedCost) ? Number(bom.estimated_cost ?? bom.estimatedCost).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Primary Action */}
                      <div className="lg:col-span-3 flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => navigate(`/product/bom/${bom.id}`)}
                          className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-slate-100 transition-colors"
                          title="View Details"
                        >
                          <ChevronRight className="w-5 h-5 text-slate-500 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <div className="w-[1px] h-8 bg-slate-200 dark:bg-slate-800 mx-2 hidden lg:block" />
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEdit(bom.id)}
                            className="text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 p-2.5 rounded-xl border-0"
                            title="Edit BOM"
                          >
                            <Pencil className="w-5 h-5" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => downloadPDFMut.mutate(bom.id)}
                            className="text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-500/10 p-2.5 rounded-xl border-0"
                            title="Export PDF"
                            loading={downloadPDFMut.isPending}
                          >
                            <FileOutput className="w-5 h-5" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleDelete(bom.id)}
                            className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 p-2.5 rounded-xl border-0"
                            title="Delete BOM"
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Persistence Meta */}
      <div className="mt-12 text-center text-slate-400 dark:text-slate-500 text-sm font-medium">
        Connected | {filteredBOMs.length} Active BOMs
      </div>
    </div>
  );
};

// Re-using/defining icons that might be missing in local scope or imports
const CheckCircle = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const Clock = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const RefreshCcw = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>;
const AlertCircle = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const Info = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

export default BOMListPage;
