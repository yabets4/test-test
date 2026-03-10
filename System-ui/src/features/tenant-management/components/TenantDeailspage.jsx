import { useParams, Link } from "react-router-dom";
import {
    ArrowLeft, TrendingUp, Clock, Users, ShieldCheck, Activity,
    ShieldAlert, BarChart3, Users2, Package, Layout, FileText,
    Banknote, ExternalLink, Settings, MoreVertical, CreditCard,
    DollarSign, MapPin, Building2, Smartphone, Mail, Phone
} from "lucide-react";
import { useCompanyDetails } from "../../../hooks/useCompany.js";

import CompanyHistoryPage from "./details/UserList";
import MetricCard from "../../../components/MetricCard.jsx";
import LoadingSpinner from "../../../components/LoadingSpinner";
import AlertWindow from "../../../components/AlertWindow";

const TenantDetailsPage = () => {
    const { companyId } = useParams();
    const { data: details, isLoading, isError, error } = useCompanyDetails(companyId);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
                <div className="text-center">
                    <LoadingSpinner />
                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">Initializing Control Center...</p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 py-10 px-4">
                <AlertWindow type="error" message={`Control Center Error: ${error.message}`} />
            </div>
        );
    }

    if (!details) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 py-10 px-4">
                <div className="glass-panel max-w-lg text-center p-12 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-100 to-orange-100 dark:from-rose-950/50 dark:to-orange-950/50 flex items-center justify-center mx-auto">
                        <ShieldAlert size={40} className="text-rose-600 dark:text-rose-400" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 mb-2">System Missing Tenant</h1>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Identifier <code className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-xs">{companyId}</code> not recognized.
                        </p>
                    </div>
                    <Link
                        to="/tenants"
                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/50 transition-all duration-300 hover:scale-105"
                    >
                        <ArrowLeft size={18} className="mr-2" />
                        Return to Registry
                    </Link>
                </div>
            </div>
        );
    }

    const {
        companyProfile,
        profiles,
        subscription,
        paymentSetup,
        usage,
        marketing,
        invoices,
        risk,
        users
    } = details;

    const marketingStats = [
        { label: "Growth Nodes", value: marketing.customers, sub: "Total Customers", icon: Users2, color: "indigo" },
        { label: "Active Pipeline", value: marketing.leads, sub: "Total Leads", icon: Activity, color: "emerald" },
        { label: "Proposals", value: marketing.quotes, sub: "Total Quotes", icon: FileText, color: "amber" },
        { label: "Sales Velocity", value: marketing.orders, sub: "Total Orders", icon: Layout, color: "blue" },
        { label: "Workforce", value: marketing.employees, sub: "Registered Staff", icon: Users, color: "purple" },
        { label: "Inventory", value: marketing.products, sub: "Unique SKUs", icon: Package, color: "rose" },
    ];

    return (
        <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950/50 page-transition">
            <div className="max-w-[1600px] mx-auto space-y-6">

                {/* --- Top Navigation Bar --- */}
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-4">
                        <Link
                            to="/tenants"
                            className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all hover:shadow-md group"
                        >
                            <ArrowLeft size={20} className="transition-transform group-hover:-translate-x-1" />
                        </Link>
                        <div>
                            <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                <span>Tenant Registry</span>
                                <span>/</span>
                                <span className="text-indigo-600 dark:text-indigo-400">{companyProfile.companyName}</span>
                            </div>
                            <h1 className="text-xl font-black text-slate-900 dark:text-slate-100 flex items-center">
                                Control Center
                                <span className="ml-3 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-[10px] text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-200 dark:border-indigo-800/50">v4.0.2</span>
                            </h1>
                        </div>
                    </div>

                </div>

                {/* --- Main Dashboard Grid --- */}
                <div className="grid grid-cols-12 gap-6">

                    {/* --- Left Column: Identity & Access (33%) --- */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">

                        {/* Profile Identity Card */}
                        <div className="glass-panel overflow-hidden animate-in fade-in slide-in-from-left-4 duration-500">
                            <div className="h-24 bg-gradient-to-br from-indigo-600/10 via-violet-600/10 to-transparent relative">
                                <div className="absolute -bottom-10 left-6">
                                    <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-900 border-4 border-white dark:border-slate-900 shadow-xl flex items-center justify-center text-3xl font-black text-indigo-600 dark:text-indigo-400">
                                        {companyProfile.companyLogo ? (
                                            <img src={companyProfile.companyLogo} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                                        ) : (
                                            companyProfile.companyName?.charAt(0)
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="pt-14 p-6 space-y-4">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">
                                        {companyProfile.companyName}
                                    </h2>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic mt-0.5">{companyProfile.legalName}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100 dark:border-slate-800/50">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Status</p>
                                        <div className="flex items-center">
                                            <div className={`w-2 h-2 rounded-full mr-2 ${companyProfile.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{companyProfile.status}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Currency</p>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center">
                                            <DollarSign size={14} className="mr-1 text-slate-400" />
                                            {companyProfile.defaultCurrency}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400 hover:text-indigo-500 transition-colors group">
                                        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/20 transition-all">
                                            <MapPin size={16} />
                                        </div>
                                        <span className="text-sm font-medium leading-snug">{companyProfile.physicalAddress}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400">
                                        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <Building2 size={16} />
                                        </div>
                                        <span className="text-sm font-medium">{companyProfile.industry} • {companyProfile.businessModel}</span>
                                    </div>
                                    {/* Legal Documents */}
                                    <div className="pt-4">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Legal Documents</p>
                                        <div className="space-y-2">
                                            {companyProfile.tinDocument && (
                                                <a href={companyProfile.tinDocument} target="_blank" rel="noreferrer" className="flex items-center space-x-2 text-sm text-indigo-600 hover:underline">
                                                    <ExternalLink size={14} />
                                                    <span className="font-bold">TIN Document</span>
                                                    <span className="text-xs text-slate-500">{companyProfile.tinDocument.split('/').pop()}</span>
                                                </a>
                                            )}
                                            {companyProfile.businessLicense && (
                                                <a href={companyProfile.businessLicense} target="_blank" rel="noreferrer" className="flex items-center space-x-2 text-sm text-indigo-600 hover:underline">
                                                    <ExternalLink size={14} />
                                                    <span className="font-bold">Business License</span>
                                                    <span className="text-xs text-slate-500">{companyProfile.businessLicense.split('/').pop()}</span>
                                                </a>
                                            )}
                                            {companyProfile.tradeLicense && (
                                                <a href={companyProfile.tradeLicense} target="_blank" rel="noreferrer" className="flex items-center space-x-2 text-sm text-indigo-600 hover:underline">
                                                    <ExternalLink size={14} />
                                                    <span className="font-bold">Trade License</span>
                                                    <span className="text-xs text-slate-500">{companyProfile.tradeLicense.split('/').pop()}</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Subscription & Billing Widget */}
                        <div className="glass-panel p-6 space-y-5 animate-in fade-in slide-in-from-left-4 duration-500 delay-75">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                                    <CreditCard size={16} className="mr-2 text-emerald-500" />
                                    Subscription
                                </h3>
                            </div>

                            <div className="p-4 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl text-white shadow-lg shadow-indigo-200 dark:shadow-none relative overflow-hidden group">
                                <Package size={80} className="absolute -right-4 -bottom-4 text-white/10 group-hover:scale-110 transition-transform duration-500" />
                                <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest mb-1">Active Plan</p>
                                <h4 className="text-2xl font-black mb-1">{subscription.pricingTier}</h4>
                                <p className="text-xs text-indigo-50 font-medium">Limited to {subscription.limits?.users} Users</p>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/50">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                                            <Mail size={16} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Billing Contact</p>
                                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{paymentSetup.billingContactName}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/50">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                                            <CreditCard size={16} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Payment Method</p>
                                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{paymentSetup.preferredPaymentMethod}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Personnel Widget */}
                        <div className="glass-panel p-6 space-y-4 animate-in fade-in slide-in-from-left-4 duration-500 delay-150">
                            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Key Personnel</h3>
                            <div className="space-y-3">
                                {users.map((user, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-800 group">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-xs">
                                                {user.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{user.name}</p>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium capitalize">{user.role}</p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-indigo-600 rounded-lg"><Mail size={14} /></button>
                                            <button className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-indigo-600 rounded-lg"><Phone size={14} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* --- Right Column: Insights & Activity (66%) --- */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">

                        {/* --- Scale & Growth Insights --- */}
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                                    <BarChart3 size={18} className="mr-2 text-indigo-500" />
                                    Growth & Performance
                                </h3>
                                <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase">Last 30 Days</div>
                            </div>
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                                {marketingStats.map((stat, idx) => (
                                    <div key={idx} className="glass-panel p-5 relative overflow-hidden hover:scale-[1.03] transition-all duration-300 group border-b-2 border-transparent hover:border-indigo-500/30">
                                        <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 bg-${stat.color}-500/5 rounded-full`} />
                                        <div className="flex items-center space-x-4 mb-3">
                                            <div className={`p-2 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 text-${stat.color}-600 dark:text-${stat.color}-400 rounded-xl group-hover:scale-110 transition-transform`}>
                                                <stat.icon size={20} />
                                            </div>
                                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-tight">{stat.label}</p>
                                        </div>
                                        <div className="flex items-end justify-between">
                                            <h4 className="text-3xl font-black text-slate-900 dark:text-white leading-none">{stat.value}</h4>
                                            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 pb-1">{stat.sub}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* --- System Health & Usage Grid --- */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-right-4 duration-500 delay-75">

                            {/* Usage Visualization */}
                            <div className="glass-panel p-6 space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                                        <Activity size={18} className="mr-2 text-emerald-500" />
                                        System Health
                                    </h3>
                                    <div className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 rounded-lg">Operational</div>
                                </div>
                                <div className="space-y-4">
                                    <div className="relative pt-4">
                                        <div className="flex justify-between items-end mb-2">
                                            <div>
                                                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">API Throughput</p>
                                                <p className="text-2xl font-black text-slate-900 dark:text-white">{usage.total?.total_requests?.toLocaleString()}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Sync Ratio</p>
                                                <p className="text-lg font-black text-emerald-500">99.9%</p>
                                            </div>
                                        </div>
                                        <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full w-[85%]" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Risk Assessment</p>
                                            <div className="flex items-center">
                                                <div className={`w-3 h-3 rounded-full mr-2 ${risk.risk_score > 50 ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                                                <span className="text-lg font-black text-slate-800 dark:text-white">{risk.risk_score}% {risk.status}</span>
                                            </div>
                                        </div>
                                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Security Pulse</p>
                                            <div className="flex items-center">
                                                <ShieldCheck size={18} className="mr-2 text-indigo-500" />
                                                <span className="text-lg font-black text-slate-800 dark:text-white">Active</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Financials */}
                            <div className="glass-panel p-6 space-y-4">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                                    <Banknote size={18} className="mr-2 text-blue-500" />
                                    Financial Activity
                                </h3>
                                <div className="space-y-3">
                                    {invoices.length > 0 ? (
                                        invoices.map((inv, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800/50 group hover:border-indigo-200 transition-colors">
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-white dark:bg-slate-800 rounded-lg group-hover:scale-110 transition-transform">
                                                        <FileText size={16} className="text-indigo-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{inv.invoice_number}</p>
                                                        <p className="text-[10px] text-slate-500 dark:text-slate-500 font-medium tracking-wide">{new Date(inv.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-black text-slate-900 dark:text-white">{inv.amount} {companyProfile.defaultCurrency}</p>
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${inv.status === 'Paid' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600' : 'bg-rose-100 dark:bg-rose-950/40 text-rose-600'}`}>
                                                        {inv.status}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-8 opacity-40">
                                            <CreditCard size={32} className="mb-2" />
                                            <p className="text-xs font-bold">No Recent Transactions</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* --- User Activity Table --- */}
                        <div className="glass-panel overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500 delay-150">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/50 flex items-center justify-between">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                                    <Smartphone size={18} className="mr-2 text-purple-500" />
                                    Access & Engagement
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                                    <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Operator Identifier</th>
                                            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">Engagement Score</th>
                                            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Last Pulse</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                                        {usage.users?.length > 0 ? (
                                            usage.users.map((user, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center space-x-3 text-sm font-bold text-slate-700 dark:text-slate-200">
                                                            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors">OP-{idx + 1}</div>
                                                            <span>{user.user_id}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-full font-black text-[11px] border border-indigo-100 dark:border-indigo-800/50">
                                                            {user.request_count}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center text-xs font-medium text-slate-500 dark:text-slate-400">
                                                            <Clock size={12} className="mr-2" />
                                                            {user.last_request ? new Date(user.last_request).toLocaleString() : "Syncing..."}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="3" className="px-6 py-12 text-center text-sm text-slate-400 italic">No operators active in current session.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* --- History Section --- */}
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500 delay-200">
                            <CompanyHistoryPage profiles={profiles} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TenantDetailsPage;