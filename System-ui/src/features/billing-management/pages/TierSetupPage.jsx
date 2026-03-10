import { useState } from "react";
import TierList from "../components/TierList";
import TierForm from "../components/TierForm";
import UsageMetrics from "../components/UsageMetrics";
import {
  usePricingTiers,
  useCreatePricingTier,
  useUpdatePricingTier,
  useDeletePricingTier,
} from "../../../hooks/usePricingTiers";
import { useAdminDashboard } from "../../../hooks/useAdminDashboard";
import { PlusCircle, Layers, TrendingUp, Zap, Users, DollarSign, Calculator } from "lucide-react";
import Button from '../../../components/Button';
import LoadingSpinner from '../../../components/LoadingSpinner';
import TierDetails from '../components/TierDetails';
import SubscriptionCalculator from '../components/SubscriptionCalculator';

function TierSetupPage() {
  const { data: tiers = [], isLoading } = usePricingTiers();
  const { data: dashboardStats } = useAdminDashboard();
  const createTier = useCreatePricingTier();
  const updateTier = useUpdatePricingTier();
  const deleteTier = useDeletePricingTier();

  const [editingTier, setEditingTier] = useState(null);
  const [viewingTier, setViewingTier] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    monthly_price: "",
    annual_price: "",
    included_users: "",
    total_customer: "",
    total_leads: "",
    modules: [],
  });

  const stats = dashboardStats?.data || {};

  const usageMetrics = {
    activeUsers: stats.activeUsers || 0,
    totalCustomers: stats.totalCustomers || 0,
    revenueProcessed: `ETB ${(stats.totalRevenue || 0).toLocaleString()}`,
    storageConsumption: stats.storageConsumption || "0.5 GB",
    apiCallVolume: stats.apiCallVolume || "0",
  };

  const defaultTier = {
    name: "",
    monthly_price: "",
    annual_price: "",
    included_users: "",
    total_customer: "",
    total_leads: "",
    modules: [],
  };

  const handleCreateNew = () => {
    setEditingTier(null);
    setFormData(defaultTier);
  };

  const handleEditTier = (tier) => {
    setEditingTier(tier);
    setFormData({ ...tier, modules: tier.modules || [] });
    // Scroll to form on mobile
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleViewTier = (tier) => {
    setViewingTier(tier);
  };

  const handleFormChange = (newFormData) => {
    setFormData(newFormData);
  };

  const handleCancel = () => {
    setEditingTier(null);
    setFormData(defaultTier);
  };

  const handleSaveTier = (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      monthly_price: Number(formData.monthly_price) || 0,
      annual_price: Number(formData.annual_price) || 0,
      included_users: Number(formData.included_users) || 1,
      total_customer: Number(formData.total_customer) || 0,
      total_leads: Number(formData.total_leads) || 0,
      modules: formData.modules || [],
    };

    if (editingTier) {
      updateTier.mutate(
        { tier_id: editingTier.tier_id, data: payload },
        {
          onSuccess: handleCancel,
          onError: (err) => alert(`Failed to update tier: ${err.message}`)
        }
      );
    } else {
      createTier.mutate(payload, {
        onSuccess: handleCancel,
        onError: (err) => alert(`Failed to create tier: ${err.message}`)
      });
    }
  };

  const handleDeleteTier = (tier_id) => {
    deleteTier.mutate(tier_id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50 dark:from-slate-950 dark:via-indigo-950/30 dark:to-slate-950 p-6 md:p-8">
      {/* Modern Header with Glassmorphism */}
      <div className="max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 p-8 md:p-10 mb-8 shadow-2xl shadow-indigo-200/50">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-xl"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-sm">
                    <Layers className="w-7 h-7 text-white" />
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                    Pricing <span className="text-indigo-200">Architecture</span>
                  </h1>
                </div>
                <p className="text-indigo-100 dark:text-indigo-200 text-lg font-medium max-w-2xl">
                  Design your subscription ecosystem with granular module control and modern tier management.
                </p>
              </div>

              {!editingTier ? (
                <div className="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white font-bold">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  New Tier Draft
                </div>
              ) : (
                <button
                  onClick={handleCreateNew}
                  className="group relative px-6 py-3.5 bg-white dark:bg-slate-100 text-indigo-600 dark:text-indigo-700 rounded-2xl font-bold shadow-xl shadow-black/10 dark:shadow-black/20 hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2 self-start md:self-center"
                >
                  <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                  <span>Create New Tier</span>
                </button>
              )}
            </div>

            {/* Quick Stats */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="backdrop-blur-md bg-white/10 rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/20">
                    <Layers className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-indigo-100 dark:text-indigo-200 text-xs font-semibold uppercase tracking-wider">Active Tiers</p>
                    <p className="text-white dark:text-slate-100 text-2xl font-black">{tiers.length}</p>
                  </div>
                </div>
              </div>

              <div className="backdrop-blur-md bg-white/10 rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/20">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-indigo-100 dark:text-indigo-200 text-xs font-semibold uppercase tracking-wider">Total Subscribers</p>
                    <p className="text-white dark:text-slate-100 text-2xl font-black">{stats.activeUsers || 0}</p>
                  </div>
                </div>
              </div>

              <div className="backdrop-blur-md bg-white/10 rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/20">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-indigo-100 dark:text-indigo-200 text-xs font-semibold uppercase tracking-wider">Revenue MRR</p>
                    <p className="text-white dark:text-slate-100 text-2xl font-black">ETB {(stats.totalRevenue || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Tier Form Section - Always Opened */}
          <div className="lg:col-span-5 animate-in fade-in slide-in-from-left duration-500">
            <div className="sticky top-6">
              <TierForm
                formData={formData}
                onFormChange={handleFormChange}
                onSave={handleSaveTier}
                onCancel={handleCancel}
                isEditing={!!editingTier}
              />
            </div>
          </div>

          {/* Tier List Section */}
          <div className="lg:col-span-7 transition-all duration-500">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  Market Offerings
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage and configure your subscription tiers</p>
              </div>
            </div>

            {isLoading ? (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 py-24 flex flex-col items-center justify-center">
                <LoadingSpinner size="large" />
                <p className="mt-6 text-slate-400 dark:text-slate-500 font-semibold text-lg">Loading pricing tiers...</p>
              </div>
            ) : tiers.length === 0 ? (
              <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 p-16 text-center">
                <div className="inline-flex p-5 rounded-3xl bg-indigo-100 dark:bg-indigo-900 mb-4">
                  <Layers className="w-12 h-12 text-indigo-600 dark:text-indigo-300" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No Tiers Yet</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
                  Start building your pricing strategy by creating your first subscription tier.
                </p>
                <button
                  onClick={handleCreateNew}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl font-bold hover:bg-indigo-700 dark:hover:bg-indigo-600 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 hover:shadow-xl transition-all duration-300"
                >
                  <PlusCircle className="w-5 h-5" />
                  Create First Tier
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <TierList
                  tiers={tiers}
                  onEdit={handleEditTier}
                  onCreate={handleCreateNew}
                  onDelete={handleDeleteTier}
                  onView={handleViewTier}
                />
              </div>
            )}
          </div>
        </div>

        {/* Usage Metrics Section */}
        <div className="mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 dark:text-indigo-300 ">
              <TrendingUp className="w-6 h-6 text-indigo-600 dark:text-indigo-400 dark:text-indigo-300 " />
              Platform Analytics
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Monitor system-wide usage and performance metrics</p>
          </div>
          <UsageMetrics metrics={usageMetrics} />
        </div>

        {/* Subscription Calculator Section */}
        <div className="mt-12 mb-24">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 dark:text-indigo-300">
              <Calculator className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              Subscription Planning
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Tools to manage and project subscription lifecycles</p>
          </div>
          <div className="max-w-2xl">
            <SubscriptionCalculator />
          </div>
        </div>
      </div>

      {/* Tier Details Modal */}
      {viewingTier && (
        <TierDetails
          tier={viewingTier}
          onClose={() => setViewingTier(null)}
          onEdit={handleEditTier}
        />
      )}
    </div>
  );
}

export default TierSetupPage;