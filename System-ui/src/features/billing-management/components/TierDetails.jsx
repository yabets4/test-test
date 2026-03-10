import { Users, Package, Sparkles, X, CheckCircle2, Circle } from 'lucide-react';

const TierDetails = ({ tier, onClose, onEdit }) => {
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

    const enabledModules = tier.modules || [];

    return (
        <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl dark:shadow-slate-950/50 max-w-5xl w-full max-h-[90vh] overflow-hidden animate-in zoom-in duration-300">
                {/* Header */}
                <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8">
                    <div className="absolute inset-0 bg-white/10 backdrop-blur-xl"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>

                    <div className="relative z-10 flex items-start justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-sm">
                                    <Package className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-4xl font-black text-white dark:text-slate-100 tracking-tight">{tier.name}</h2>
                                    <p className="text-indigo-100 dark:text-indigo-200 text-sm font-semibold">Version {tier.version}</p>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Pricing Cards */}
                    <div className="relative z-10 mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="backdrop-blur-md bg-white/10 rounded-2xl p-5 border border-white/20">
                            <p className="text-indigo-100 dark:text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-2">Monthly Rate</p>
                            <p className="text-white dark:text-slate-100 text-4xl font-black">{tier.monthly_price} <span className="text-xl text-indigo-200 dark:text-indigo-300">ETB</span></p>
                        </div>

                        <div className="backdrop-blur-md bg-white/10 rounded-2xl p-5 border border-white/20">
                            <p className="text-indigo-100 dark:text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-2">Annual Rate</p>
                            <p className="text-white dark:text-slate-100 text-4xl font-black">{tier.annual_price} <span className="text-xl text-indigo-200 dark:text-indigo-300">ETB</span></p>
                            {tier.annual_price > 0 && (
                                <p className="text-emerald-300 text-xs font-bold mt-1">
                                    Save {Math.round((1 - (tier.annual_price / (tier.monthly_price * 12))) * 100)}% annually
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto max-h-[60vh]">
                    {/* Resource Limits */}
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            Resource Allocation
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border border-indigo-200 dark:border-indigo-800">
                                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Included Users</p>
                                <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{tier.included_users}</p>
                            </div>

                            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border border-emerald-200 dark:border-emerald-800">
                                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Max Customers</p>
                                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{tier.total_customer}</p>
                            </div>

                            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border border-blue-200 dark:border-blue-800">
                                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Max Leads</p>
                                <p className="text-3xl font-black text-blue-600 dark:text-blue-400">{tier.total_leads}</p>
                            </div>
                        </div>
                    </div>

                    {/* Module Access Matrix */}
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            Feature Access Matrix
                        </h3>

                        <div className="space-y-3">
                            {ERP_MODULES.map(module => {
                                const enabledModule = enabledModules.find(m => m.id === module.id);
                                const isEnabled = !!enabledModule;

                                return (
                                    <div
                                        key={module.id}
                                        className={`rounded-2xl overflow-hidden transition-all duration-300 ${isEnabled
                                            ? 'bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-2 border-indigo-200 dark:border-indigo-800'
                                            : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 opacity-50'
                                            }`}
                                    >
                                        <div className="p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                {isEnabled ? (
                                                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                                ) : (
                                                    <Circle className="w-6 h-6 text-slate-400" />
                                                )}
                                                <div>
                                                    <p className={`font-bold ${isEnabled ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                                        {module.name}
                                                    </p>
                                                    {isEnabled && enabledModule.subModules && (
                                                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                                            {enabledModule.subModules.length} / {module.subModules.length} features enabled
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {isEnabled && (
                                                <div className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900 border border-emerald-300 dark:border-emerald-700">
                                                    <span className="text-xs font-black text-emerald-700 dark:text-emerald-300">ACTIVE</span>
                                                </div>
                                            )}
                                        </div>

                                        {isEnabled && enabledModule.subModules && enabledModule.subModules.length > 0 && (
                                            <div className="px-4 pb-4 pt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                                {module.subModules.map(subModule => {
                                                    const isSubEnabled = enabledModule.subModules.includes(subModule.id);
                                                    return (
                                                        <div
                                                            key={subModule.id}
                                                            className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 ${isSubEnabled
                                                                ? 'bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                                                                : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                                                                }`}
                                                        >
                                                            <div className={`w-1.5 h-1.5 rounded-full ${isSubEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                                                            <span className="text-xs font-semibold">{subModule.name}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-600 transition-all duration-300"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => {
                            onEdit(tier);
                            onClose();
                        }}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white font-bold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 hover:shadow-xl hover:shadow-indigo-300 dark:hover:shadow-indigo-800 transition-all duration-300"
                    >
                        Edit This Tier
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TierDetails;
