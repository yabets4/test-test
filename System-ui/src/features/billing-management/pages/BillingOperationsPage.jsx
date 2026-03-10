import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBillingOperations } from '../../../hooks/useBillingOperations';
import BillingHistoryTable from '../components/BillingHistoryTable';
import { Sparkles, CreditCard, Receipt, BarChart3, ArrowUpRight, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

function BillingOperationsPage() {
  const { invoices, isLoading, issueRefund } = useBillingOperations();

  const handleIssueRefund = async (invoiceId) => {
    try {
      if (window.confirm('Are you sure you want to issue a refund for this invoice?')) {
        await issueRefund.mutateAsync(invoiceId);
        toast.success('Refund issued successfully');
      }
    } catch (err) {
      toast.error('Failed to issue refund');
      console.error(err);
    }
  };

  const pendingInvoices = invoices.filter(inv => inv.status === 'Pending').length;
  const totalRevenue = invoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);

  // Use unique companies from invoices as a rough proxy for "active" if no specific subscription count
  const uniqueCompanies = [...new Set(invoices.map(inv => inv.company_id))].length;

  const stats = [
    {
      label: 'Active Partners',
      value: uniqueCompanies.toString(),
      icon: Sparkles,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10'
    },
    {
      label: 'Total Revenue',
      value: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'ETB',
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(totalRevenue),
      icon: TrendingUp,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    },
    {
      label: 'Pending Ledger',
      value: pendingInvoices.toString(),
      icon: Receipt,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10'
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 relative min-h-screen overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10"
      >
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">
              SaaS Billing <span className="text-indigo-500">Center</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              Global subscription oversight and revenue management.
            </p>
          </div>
          <button
            className="flex items-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Config Global Tiers
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="p-6 rounded-2xl glass-card border border-white/20 hover:border-indigo-500/30 transition-all duration-300 group"
            >
              <div className="flex justify-between items-start">
                <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} mb-4`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="p-1 rounded-md bg-slate-100 dark:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold mb-1 uppercase tracking-wider">
                {stat.label}
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
                {stat.value}
              </h3>
            </motion.div>
          ))}
        </div>

        {/* Billing History Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
              <Receipt className="w-6 h-6 mr-3 text-indigo-500" />
              Recent Revenue Handshakes
            </h2>
            <div className="flex space-x-2">
              <button className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-indigo-500 hover:text-white transition-all">
                Export Ledger
              </button>
            </div>
          </div>

          <BillingHistoryTable
            invoices={invoices}
            onViewInvoice={(id) => toast.loading('Opening ledger insight...', { duration: 1500 })}
            onDownloadInvoice={(id) => toast.success('Invoice sequence queued for download')}
            onRefund={handleIssueRefund}
          />
        </motion.div>

        {/* Usage Analytics Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-12 p-8 rounded-3xl glass-card border border-white/20 dark:border-white/10 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-700">
            <BarChart3 className="w-32 h-32 text-indigo-500" />
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">API Utilization Engine</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl font-medium leading-relaxed">
              Global usage tracking for all active tenants. Our high-fidelity metering system captures thousands of requests per second
              to ensure precise usage-based billing and performance optimization.
            </p>
            <div className="mt-8 flex items-center space-x-6 text-sm font-bold">
              <div className="flex items-center text-emerald-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-2" />
                System Synchronized
              </div>
              <button className="text-indigo-500 hover:text-indigo-600 transition-colors flex items-center group/btn">
                Launch Metrics Dashboard
                <ArrowUpRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default BillingOperationsPage;
