import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { DollarSign, Users, TrendingUp, Sparkles, Package, Settings, X } from 'lucide-react';

const ERP_MODULES = [
  {
    id: 'crm',
    name: 'Customer Relationship Mgt (CRM)',
    subModules: [
      { id: 'leads', name: 'Leads & Prospects' },
      { id: 'ads', name: 'Ads Management' },
      { id: 'customers', name: 'Customer Database' },
      { id: 'opportunities', name: 'Opportunities' },
      { id: 'quotes', name: 'Quotations' },
      { id: 'orders', name: 'Sales Orders' },
      { id: 'marketing', name: 'Marketing Campaigns' },
      { id: 'locations', name: 'Client Locations' },
      { id: 'report', name: 'Sales Analytics & Reports' }
    ]
  },
  {
    id: 'hr',
    name: 'Human Capital Management (HR)',
    subModules: [
      { id: 'employee', name: 'Employee Mgt' },
      { id: 'attendance', name: 'Attendance Tracking' },
      { id: 'leave', name: 'Leave Management' },
      { id: 'payroll', name: 'Payroll Processing' },
      { id: 'onboarding', name: 'Recruitment/Onboarding' },
      { id: 'offboarding', name: 'Exit/Offboarding' },
      { id: 'performance', name: 'Performance/KPIs' },
      { id: 'shift', name: 'Shift Scheduling' },
      { id: 'departments', name: 'Org Structure' },
      { id: 'self_service', name: 'Self Service (ESS)' },
      { id: 'assigned_tools', name: 'Personal Tool Sets' },
      { id: 'audit', name: 'HR Audit Trails' },
      { id: 'reports', name: 'HR Analytics' }
    ]
  },
  {
    id: 'finance',
    name: 'Finance & Accounting',
    subModules: [
      { id: 'coa', name: 'Chart of Accounts' },
      { id: 'journal', name: 'Journal Entries' },
      { id: 'ar', name: 'Accounts Receivable' },
      { id: 'ap', name: 'Accounts Payable' },
      { id: 'budget', name: 'Budgeting' },
      { id: 'tax', name: 'Tax Mgt' },
      { id: 'loan', name: 'Loans & Credit' },
      { id: 'fixed_asset_fin', name: 'Asset Financing' },
      { id: 'forecasting', name: 'Financial Forecasting' },
      { id: 'variance', name: 'Variance Analysis' },
      { id: 'periods', name: 'Financial Periods' },
      { id: 'currency', name: 'Multi-Currency Mgt' },
      { id: 'reports', name: 'Financial Statements' }
    ]
  },
  {
    id: 'inventory',
    name: 'Inventory & Materials',
    subModules: [
      { id: 'raw_materials', name: 'Raw Materials' },
      { id: 'finished_products', name: 'Finished Goods' },
      { id: 'movements', name: 'Stock Movements' },
      { id: 'fixed_assets', name: 'Fixed Asset Registry' },
      { id: 'maintenance', name: 'Asset Maintenance' },
      { id: 'tools', name: 'Tools & Machinery' },
      { id: 'categories', name: 'Inventory Classes' },
      { id: 'suppliers', name: 'Supplier Database' }
    ]
  },
  {
    id: 'procurement',
    name: 'Procurement & Sourcing',
    subModules: [
      { id: 'requisitions', name: 'Purchase Requests' },
      { id: 'purchase_orders', name: 'Purchase Orders' },
      { id: 'grn', name: 'Warehouse Receiving' },
      { id: 'sourcing', name: 'Vendor Sourcing' }
    ]
  },
  {
    id: 'product',
    name: 'Product Engineering',
    subModules: [
      { id: 'product', name: 'Product Engineering' },
      { id: 'bom', name: 'Bill of Materials' },
      { id: 'design', name: 'Design Library' },
      { id: 'costing', name: 'Product Costing' },
      { id: 'advanced', name: 'Engineered Solutions' }
    ]
  },
  {
    id: 'projects',
    name: 'Project & Production',
    subModules: [
      { id: 'project', name: 'Project Control' },
      { id: 'tasks', name: 'Task/Production Flow' },
      { id: 'tool_assignments', name: 'Project Tool Sets' },
      { id: 'team', name: 'Team Allocation' }
    ]
  },
  {
    id: 'notifications',
    name: 'Notifications & Comms',
    subModules: [
      { id: 'sms', name: 'SMS Hub' },
      { id: 'email', name: 'Email Campaigns' },
      { id: 'telegram', name: 'Telegram Bridge' },
      { id: 'push', name: 'System Alerts' },
      { id: 'internal', name: 'In-App Notifs' }
    ]
  },
  {
    id: 'payment',
    name: 'Payment Gateways',
    subModules: [
      { id: 'telebirr', name: 'Telebirr Integration' },
      { id: 'chapa', name: 'Chapa Gateway' },
      { id: 'bank', name: 'Bank Transfers' }
    ]
  },
  {
    id: 'customerPortal',
    name: 'B2B Customer Portal',
    subModules: [
      { id: 'orders', name: 'Order Placement' },
      { id: 'tracking', name: 'Order Tracking' },
      { id: 'statements', name: 'Account Statements' }
    ]
  },
  {
    id: 'telegramModule',
    name: 'Telegram Bot Mgt',
    subModules: [
      { id: 'bot_config', name: 'Bot Configuration' },
      { id: 'crm_bridge', name: 'CRM Integration' },
      { id: 'alerts', name: 'Bot Alerts' }
    ]
  },
  {
    id: 'marketing',
    name: 'Marketing & Growth',
    subModules: [
      { id: 'dashboard', name: 'Marketing Dashboard' },
      { id: 'campaigns', name: 'Campaigns' },
      { id: 'segments', name: 'Customer Segments' },
      { id: 'automation', name: 'Automation Rules' },
      { id: 'referrals', name: 'Referral & Loyalty' },
      { id: 'affiliates', name: 'Affiliate Partners' },
      { id: 'coupons', name: 'Coupons & Promos' },
      { id: 'templates', name: 'Email Templates' }
    ]
  },
  {
    id: 'system',
    name: 'Core System Mgt',
    subModules: [
      { id: 'rbac', name: 'Access Control' },
      { id: 'monitoring', name: 'Live Monitoring' },
      { id: 'logs', name: 'Debug Logs' },
      { id: 'audit', name: 'Security Audit' },
      { id: 'settings', name: 'Global Settings' }
    ]
  }
];

const TierForm = ({ formData, onFormChange, onSave, onCancel, isEditing }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFormChange({ ...formData, [name]: value });
  };

  return (
    <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl dark:shadow-slate-950/50 overflow-hidden border border-slate-200 dark:border-slate-700">
      {/* Gradient Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-6">
        <div className="absolute inset-0 bg-white/10 backdrop-blur-xl"></div>
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-sm">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">
                {isEditing ? 'Refine Tier' : 'Create Tier'}
              </h2>
              <p className="text-indigo-100 text-sm font-medium">Configure pricing and features</p>
            </div>
          </div>

        </div>
      </div>

      <form onSubmit={onSave} className="p-6 space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto">
        {/* Basic Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Basic Information</h3>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              Tier Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="name"
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleInputChange}
              placeholder="e.g., Enterprise, Premium, Starter"
              required
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 focus:border-indigo-400 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/50 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
            />
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-2 border-indigo-100 dark:border-indigo-800">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Pricing Structure</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="monthly_price" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Monthly Rate (ETB) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <Input
                  id="monthly_price"
                  type="number"
                  name="monthly_price"
                  value={formData.monthly_price || ''}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-indigo-200 dark:border-indigo-700 focus:border-indigo-400 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="annual_price" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Annual Rate (ETB)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <Input
                  id="annual_price"
                  type="number"
                  name="annual_price"
                  value={formData.annual_price || ''}
                  onChange={handleInputChange}
                  placeholder="0"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-indigo-200 dark:border-indigo-700 focus:border-indigo-400 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Resource Limits */}
        <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-2 border-emerald-100 dark:border-emerald-800">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resource Allocation</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="included_users" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Users <span className="text-red-500">*</span>
              </label>
              <Input
                id="included_users"
                type="number"
                name="included_users"
                value={formData.included_users || ''}
                onChange={handleInputChange}
                placeholder="5"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-emerald-200 dark:border-emerald-700 focus:border-emerald-400 dark:focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-900/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="total_customer" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Customers
              </label>
              <Input
                id="total_customer"
                type="number"
                name="total_customer"
                value={formData.total_customer || ''}
                onChange={handleInputChange}
                placeholder="1000"
                className="w-full px-4 py-3 rounded-xl border-2 border-emerald-200 dark:border-emerald-700 focus:border-emerald-400 dark:focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-900/50 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="total_leads" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Leads
              </label>
              <Input
                id="total_leads"
                type="number"
                name="total_leads"
                value={formData.total_leads || ''}
                onChange={handleInputChange}
                placeholder="5000"
                className="w-full px-4 py-3 rounded-xl border-2 border-emerald-200 dark:border-emerald-700 focus:border-emerald-400 dark:focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-900/50 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
              />
            </div>
          </div>
        </div>

        {/* Module Selection */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Feature Access</h3>
            <span className="ml-auto text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {formData.modules?.length || 0} / {ERP_MODULES.length} Modules Enabled
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2">
            {ERP_MODULES.map((module) => {
              const isModuleEnabled = formData.modules?.some(m => m.id === module.id);
              const enabledModule = formData.modules?.find(m => m.id === module.id);

              return (
                <div
                  key={module.id}
                  className={`rounded-2xl border-2 transition-all duration-300 ${isModuleEnabled
                    ? 'bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-indigo-300 dark:border-indigo-700 shadow-md shadow-indigo-100 dark:shadow-indigo-900/50'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                >
                  <div className="p-4">
                    <label className="flex items-center justify-between cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isModuleEnabled}
                          onChange={(e) => {
                            const modules = [...(formData.modules || [])];
                            if (e.target.checked) {
                              modules.push({ id: module.id, name: module.name, subModules: [] });
                            } else {
                              const index = modules.findIndex(m => m.id === module.id);
                              if (index > -1) modules.splice(index, 1);
                            }
                            onFormChange({ ...formData, modules });
                          }}
                          className="w-5 h-5 text-indigo-600 border-2 border-slate-300 dark:border-slate-600 rounded-lg focus:ring-4 focus:ring-indigo-200 dark:focus:ring-indigo-900/50 cursor-pointer transition-all"
                        />
                        <div>
                          <p className={`font-bold transition-colors ${isModuleEnabled ? 'text-indigo-900 dark:text-indigo-100' : 'text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                            {module.name}
                          </p>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {module.subModules.length} features available
                          </p>
                        </div>
                      </div>

                      {isModuleEnabled && enabledModule && (
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900 px-3 py-1 rounded-full">
                          {enabledModule.subModules?.length || 0} / {module.subModules.length}
                        </span>
                      )}
                    </label>

                    {isModuleEnabled && (
                      <div className="mt-4 pt-4 border-t border-indigo-200/50 dark:border-indigo-800/50">
                        <div className="flex items-center justify-between mb-3 px-1">
                          <p className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest">
                            Module Features
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              const modules = [...(formData.modules || [])];
                              const modIdx = modules.findIndex(m => m.id === module.id);
                              if (modIdx > -1) {
                                const allSelected = modules[modIdx].subModules?.length === module.subModules.length;
                                modules[modIdx] = {
                                  ...modules[modIdx],
                                  subModules: allSelected ? [] : module.subModules.map(s => s.id)
                                };
                                onFormChange({ ...formData, modules });
                              }
                            }}
                            className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors bg-indigo-50 dark:bg-indigo-900/40 px-2 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800"
                          >
                            {enabledModule?.subModules?.length === module.subModules.length ? 'Deselect All' : 'Select All Features'}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {module.subModules.map((sub) => {
                            const isSubEnabled = enabledModule?.subModules?.includes(sub.id);
                            return (
                              <label
                                key={sub.id}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition-all hover:bg-white/80 dark:hover:bg-slate-700/30"
                              >
                                <input
                                  type="checkbox"
                                  checked={isSubEnabled}
                                  onChange={(e) => {
                                    const modules = [...(formData.modules || [])];
                                    const modIdx = modules.findIndex(m => m.id === module.id);
                                    if (modIdx > -1) {
                                      let subs = [...(modules[modIdx].subModules || [])];
                                      if (e.target.checked) {
                                        subs.push(sub.id);
                                      } else {
                                        subs = subs.filter(id => id !== sub.id);
                                      }
                                      modules[modIdx] = { ...modules[modIdx], subModules: subs };
                                      onFormChange({ ...formData, modules });
                                    }
                                  }}
                                  className="w-4 h-4 text-indigo-600 border-2 border-indigo-300 dark:border-indigo-700 rounded focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-900/50 cursor-pointer"
                                />
                                <span className={`text-xs font-semibold transition-colors ${isSubEnabled ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-400'}`}>
                                  {sub.name}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </form>

      {/* Footer */}
      <div className="p-6 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-600 hover:border-slate-400 dark:hover:border-slate-500 transition-all duration-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          onClick={onSave}
          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white font-bold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 hover:shadow-xl hover:shadow-indigo-300 dark:hover:shadow-indigo-800 hover:scale-105 transition-all duration-300 flex items-center gap-2"
        >
          <Package className="w-5 h-5" />
          {isEditing ? 'Update Tier' : 'Create Tier'}
        </button>
      </div>
    </div>
  );
};

export default TierForm;