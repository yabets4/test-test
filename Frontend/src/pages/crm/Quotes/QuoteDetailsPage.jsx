import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, User, Tag, Calendar, DollarSign, ArrowLeft, Edit, Paperclip,
  CheckCircle, Clock, XCircle, Grid, Loader2, Download, Mail, Sparkles,
  Building2, MapPin, Info, Package, ShieldCheck, Printer, ExternalLink
} from 'lucide-react';
import { useQuote } from '../hooks/useQuotes';
import { useProfitStrategy } from '../hooks/useProfitStrategy';
import { API_BASE, getAuthHeaders } from '../../../baseApi';
import FileViewerModal from '../../../components/ui/FileViewerModal';
import { screenshotToPDF } from '../../../utils/screenshotToPDF';
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import CommunicationHistory from "../Communication/CommunicationHistory";

// Helper for currency formatting
const formatCurrency = (val) => {
  if (val == null) return 'N/A';
  const num = Number(val) || 0;
  return num.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' });
};

// Helper component for detail display
const DetailItem = ({ icon: Icon, label, value, colorClass = "blue" }) => {
  const colorStyles = {
    blue: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30",
    indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30",
    purple: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30",
    rose: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30",
    orange: "text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30"
  };

  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-white/40 dark:border-slate-700/50 group hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300">
      <div className={`p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm group-hover:scale-110 transition-transform duration-300 ${colorStyles[colorClass]}`}>
        {Icon && <Icon size={20} />}
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 block mb-1">{label}</span>
        <span className="text-sm font-bold text-slate-800 dark:text-slate-100 block truncate italic">{value || "—"}</span>
      </div>
    </div>
  );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const s = (status || '').toLowerCase();
  const config = {
    'accepted': { color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800", icon: CheckCircle },
    'approved': { color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800", icon: CheckCircle },
    'sent': { color: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-100 dark:border-blue-800", icon: Mail },
    'draft': { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700", icon: Tag },
    'expired': { color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800", icon: Clock },
    'rejected': { color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800", icon: XCircle }
  };

  const { color, icon: Icon } = config[s] || { color: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-100 dark:border-amber-800", icon: Clock };

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold tracking-wider uppercase border shadow-sm ${color}`}>
      <Icon size={14} />
      {status}
    </div>
  );
};

export default function QuoteDetailsPage() {
  const { id: quoteId } = useParams();
  const navigate = useNavigate();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerFile, setViewerFile] = useState(null);

  const { data: response, isLoading, isError, error } = useQuote(quoteId);
  const { data: strategy, isLoading: strategyLoading } = useProfitStrategy(quoteId);

  const quote = useMemo(() => response?.data || response || null, [response]);

  const items = useMemo(() => quote?.items || quote?.products || quote?.line_items || [], [quote]);

  // ... (rest of helper functions)

  // In the render loop (around the Profit Strategist card):
  // I'll replace the hardcoded values with values from the strategy object.


  // No frontend calculations - display directly from DB

  const resolveAttachmentUrl = (fileUrl) => {
    if (!fileUrl) return null;
    try {
      const u = new URL(fileUrl);
      return u.toString();
    } catch (e) { }
    const origin = new URL(API_BASE).origin;
    if (fileUrl.startsWith('/')) return `${origin}${fileUrl}`;
    const companyId = quote?.company_id || quote?.company || 'default';
    return `${origin}/uploads/${companyId}/quotes/${fileUrl}`;
  };

  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPDF = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(`${API_BASE}/crm/quote/${quoteId}/export`, {
        headers: {
          ...getAuthHeaders(),
        },
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quote_${quote.quote_number || quoteId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err) {
      console.error('PDF export failed:', err);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) return (
    <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-900">
      <LoadingSpinner size="lg" />
    </div>
  );

  if (isError || !quote) return (
    <div className="flex flex-col justify-center items-center h-screen bg-slate-50 dark:bg-slate-900 text-center px-4">
      <div className="p-6 bg-red-50 dark:bg-red-950/20 rounded-full mb-6 italic">
        <FileText size={48} className="text-rose-500" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Registry Mismatch</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm font-medium">The specified proposal ID is either deprecated or synchronized to a different node.</p>
      <button onClick={() => navigate('/crm/quotes')} className="px-8 py-3 bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-bold uppercase tracking-wider text-xs hover:scale-105 transition-all">
        Return to Registry
      </button>
    </div>
  );

  return (
    <div id="quote-capture-wrapper" className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-[120%] bg-gradient-to-b from-blue-50 to-white dark:from-slate-800 dark:to-slate-950 pointer-events-none z-0"></div>
      <div className="absolute -top-[10%] -right-[5%] w-[50%] h-[50%] rounded-full bg-blue-400/20 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute top-[15%] -left-[5%] w-[40%] h-[40%] rounded-full bg-indigo-400/20 blur-[120px] pointer-events-none z-0 shadow-2xl"></div>

      <main id="quote-main-container" className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
        {/* Action Bar */}
        <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-5">
            <motion.button
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/crm/quotes')}
              className="id-action-bar p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-white/50 dark:border-slate-700 shadow-lg text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft size={22} />
            </motion.button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white uppercase italic tracking-tighter truncate max-w-md">
                  Quote #{quote.quote_number || quote.quote_id}
                </h1>
                <Sparkles className="text-yellow-400 animate-pulse" size={24} />
              </div>
              <div className="flex items-center gap-3 text-slate-500 font-medium text-xs italic">
                <Clock size={14} /> Registered {quote.date ? new Date(quote.date).toLocaleDateString() : 'N/A'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <StatusBadge status={quote.status} />
            <div className="id-action-bar flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(`/crm/quotes/edit/${quoteId}`)}
                className="p-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl transition-all"
              >
                <Edit size={20} className="text-blue-500" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDownloadPDF}
                disabled={isExporting}
                className={`flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-xl shadow-blue-200 dark:shadow-blue-900/40 font-bold uppercase text-xs tracking-wider ${isExporting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isExporting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download size={18} /> Export PDF
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            {/* Profit Strategist Analysis - Integrated here for high visibility */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="relative group overflow-hidden rounded-[2.5rem]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-transparent rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative bg-white/60 dark:bg-slate-800/50 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[2.5rem] p-8 shadow-2xl">
                {strategyLoading ? (
                  <div className="flex items-center justify-center p-12">
                    <Loader2 className="animate-spin text-blue-500" size={32} />
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-xl">
                          <Sparkles size={20} />
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Strategic Revenue Engine</h3>
                          <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest italic">Autonomous Deal Yield Optimization</p>
                        </div>
                      </div>
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-full text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border border-emerald-100 dark:border-emerald-800">
                        Signal: {strategy?.strategy_type || 'Processing'}
                      </div>
                    </div>

                    <p className="text-lg font-bold text-slate-700 dark:text-slate-200 leading-relaxed italic mb-8">
                      "{strategy?.reason || 'Collecting comparative market intelligence and historical deal data...'}"
                    </p>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Margin Delta */}
                      <div className="p-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50">
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Margin Delta</div>
                        <div className="text-xl font-black text-slate-800 dark:text-white font-mono italic flex items-center gap-2">
                          <span className="text-slate-400 line-through text-xs">{strategy?.current_margin}%</span>
                          <span className="text-emerald-500">{strategy?.suggested_margin}%</span>
                        </div>
                      </div>

                      {/* CLV Context */}
                      <div className="p-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50">
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Lifetime Value</div>
                        <div className="text-xl font-black text-indigo-500 font-mono italic">
                          {strategy?.context?.clv > 0 ? formatCurrency(strategy.context.clv) : 'New Entry'}
                        </div>
                      </div>

                      {/* Strategy Archetype */}
                      <div className="p-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50">
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Archetype</div>
                        <div className="text-sm font-black text-blue-500 uppercase italic">
                          {strategy?.strategy_type || 'Standard'}
                        </div>
                      </div>

                      {/* Profit Delta */}
                      <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-200 dark:shadow-none">
                        <div className="text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">Yield Upside</div>
                        <div className="text-xl font-black font-mono italic">
                          {strategy?.profit_delta > 0 ? `+${formatCurrency(strategy.profit_delta)}` : '—'}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-6 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50 overflow-hidden"
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none mb-2">Technical Proposal</h3>
                  <p className="text-blue-500 text-[10px] font-bold uppercase tracking-[0.3em] font-mono">Reference: {quoteId}</p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900 shadow-xl rounded-2xl border border-slate-100 dark:border-slate-800 text-blue-500">
                  <FileText size={32} />
                </div>
              </div>

              {/* Line Items */}
              <div className="w-full overflow-x-auto rounded-3xl border border-slate-100/30 dark:border-slate-700/30 mb-10">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                    <tr className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                      <th className="py-6 px-8">Nomenclature</th>
                      <th className="py-6 px-8 text-center">Qty</th>
                      <th className="py-6 px-8 text-right">Valuation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/30 dark:divide-slate-700/30">
                    {items.map((it, idx) => (
                      <tr key={idx} className="text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-6 px-8 italic">{it.name || it.product_name || 'Generic Item'}</td>
                        <td className="py-6 px-8 text-center">{it.quantity ?? it.qty ?? 1}</td>
                        <td className="py-6 px-8 text-right text-blue-600 dark:text-blue-400">{formatCurrency((Number(it.quantity ?? it.qty ?? 1)) * (Number(it.unit_price ?? it.price ?? 0)))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Summary */}
              <div className="flex flex-col sm:flex-row justify-between gap-10 items-end">
                <div className="max-w-sm text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-loose italic p-6 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                  Policy: This proposal is iteratively valid until the specified expiry date. Financial calculations incorporate regional tax variables.
                </div>
                <div className="w-full sm:w-80 space-y-4">
                  {/* Cost Components Breakdown */}
                  {Number(quote.estimated_material_cost || 0) > 0 && (
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-tighter">
                      <span>Material Base</span>
                      <span>{formatCurrency(quote.estimated_material_cost)}</span>
                    </div>
                  )}
                  {Number(quote.estimated_labor_cost || 0) > 0 && (
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-tighter">
                      <span>Labor Resources</span>
                      <span>{formatCurrency(quote.estimated_labor_cost)}</span>
                    </div>
                  )}
                  {Number(quote.estimated_overhead || 0) > 0 && (
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-tighter">
                      <span>Operational Overhead</span>
                      <span>{formatCurrency(quote.estimated_overhead)}</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex justify-between items-center text-xs font-black text-rose-500 uppercase tracking-tighter italic">
                      <span>Tax ({quote.tax_rate ?? 0}%)</span>
                      <span>Assessed</span>
                    </div>
                    {Number(quote.discount_percent || 0) > 0 && (
                      <div className="flex justify-between items-center text-xs font-black text-amber-500 uppercase tracking-tighter italic">
                        <span>Disc. ({quote.discount_percent}%)</span>
                        <span>Applied</span>
                      </div>
                    )}
                    {Number(quote.coupon_discount_amount || 0) > 0 && (
                      <div className="flex justify-between items-center text-xs font-black text-emerald-500 uppercase tracking-tighter italic">
                        <span>Coupon Savings</span>
                        <span>- {formatCurrency(quote.coupon_discount_amount)}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-6 mt-2 border-t-4 border-blue-600 dark:border-blue-400 flex justify-between items-baseline">
                    <span className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-widest italic">Total Cost</span>
                    <span className="text-4xl font-black text-blue-600 dark:text-blue-400 tracking-tighter italic">{formatCurrency(quote.total_amount)}</span>
                  </div>
                </div>
              </div>

              {/* Communication History Analysis */}
              <div className="mt-12">
                <CommunicationHistory entityType="Quote" entityId={quoteId} />
              </div>
            </motion.div>
          </div>

          {/* Meta/Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 space-y-6"
          >
            <section className="bg-white/50 dark:bg-slate-800/30 backdrop-blur-2xl border border-white/50 dark:border-slate-700/50 rounded-[2.5rem] p-8 shadow-xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg shadow-blue-200 dark:shadow-none">
                  <User size={20} />
                </div>
                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Identity Segment</h3>
              </div>
              <div className="space-y-4">
                <DetailItem icon={Building2} label="Entity Name" value={quote.customer_name} colorClass="blue" />
                <DetailItem icon={MapPin} label="Territory" value={quote.company_name} colorClass="indigo" />
                <DetailItem icon={ShieldCheck} label="Lifecycle Level" value={`Strategic v${quote.version || 1}`} colorClass="purple" />
              </div>
            </section>

            <section className="bg-white/50 dark:bg-slate-800/30 backdrop-blur-2xl border border-white/50 dark:border-slate-700/50 rounded-[2.5rem] p-8 shadow-xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none">
                  <Calendar size={20} />
                </div>
                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Timeline Intelligence</h3>
              </div>
              <div className="space-y-4">
                <DetailItem icon={Clock} label="Expiry Threshold" value={quote.expiration_date ? new Date(quote.expiration_date).toLocaleDateString() : 'N/A'} colorClass="rose" />
                <DetailItem icon={Package} label="Logistics Path" value={quote.delivery_terms || 'Standard Path'} colorClass="orange" />
                <DetailItem icon={DollarSign} label="Fulfilment Terms" value={quote.payment_terms || 'Post-Engagement'} colorClass="emerald" />
              </div>
            </section>

            {/* Attachments Section */}
            {(quote.attachments || []).length > 0 && (
              <section className="id-action-bar bg-white/50 dark:bg-slate-800/30 backdrop-blur-2xl border border-white/50 dark:border-slate-700/50 rounded-[2.5rem] p-8 shadow-xl">
                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                  <Paperclip className="text-blue-500" size={20} /> Repository
                </h3>
                <div className="space-y-3">
                  {quote.attachments.map((att, idx) => (
                    <a
                      key={idx}
                      href={resolveAttachmentUrl(att.file_url || att.file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 rounded-3xl bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 hover:border-blue-400 group transition-all"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <FileText className="text-slate-400 group-hover:text-blue-500" size={18} />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate">{att.description || 'Linked Asset'}</span>
                      </div>
                      <ExternalLink size={14} className="text-slate-300" />
                    </a>
                  ))}
                </div>
              </section>
            )}
          </motion.aside>
        </div>
      </main>

      <FileViewerModal isOpen={viewerOpen} onClose={() => setViewerOpen(false)} fileUrl={viewerFile} />
    </div>
  );
}
