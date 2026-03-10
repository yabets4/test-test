import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus,
    Search,
    Edit,
    Trash2,
    DollarSign,
    Briefcase,
    TrendingUp,
    Calendar,
    Filter
} from 'lucide-react';
import { useOpportunities, useDeleteOpportunity } from '../hooks/useOpportunities';
import Table from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';

const OpportunityList = () => {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [alert, setAlert] = useState(null);

    const { data: opportunities, isLoading, isError, error } = useOpportunities();
    const deleteMutation = useDeleteOpportunity();

    // Flatten data if needed, assuming API returns array of objects directly or { data: [...] }
    const opportunityData = useMemo(() => {
        if (!opportunities) return [];
        return Array.isArray(opportunities) ? opportunities : opportunities.data || [];
    }, [opportunities]);


    const filteredOpportunities = useMemo(() => {
        return opportunityData.filter(opp => {
            const matchesQuery = (
                (opp.title?.toLowerCase() || '').includes(query.toLowerCase()) ||
                (opp.customer_name?.toLowerCase() || '').includes(query.toLowerCase()) ||
                (opp.opportunity_id?.toLowerCase() || '').includes(query.toLowerCase())
            );
            const matchesStatus = statusFilter === 'All' || opp.status === statusFilter;
            return matchesQuery && matchesStatus;
        });
    }, [opportunityData, query, statusFilter]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this price inquiry?')) return;
        try {
            await deleteMutation.mutateAsync(id);
            setAlert({ type: 'success', title: 'Deleted', message: 'Price inquiry deleted successfully', autoHide: 3000 });
        } catch (err) {
            setAlert({ type: 'error', title: 'Error', message: err.message || 'Failed to delete price inquiry', autoHide: 5000 });
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB' }).format(amount || 0);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'New': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
            case 'Qualified': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400';
            case 'Proposal': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
            case 'Negotiation': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
            case 'Closed Won': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
            case 'Closed Lost': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    const columns = [
        {
            header: 'ID',
            accessor: 'opportunity_id',
            className: 'font-mono text-xs',
        },
        {
            header: 'Title',
            accessor: 'title',
            render: (row) => (
                <div className="max-w-xs">
                    <div className="font-bold text-gray-900 dark:text-white uppercase italic truncate" title={row.title}>{row.title}</div>
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-bold">{row.customer_name}</div>
                    {row.service_requested && (
                        <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 font-medium flex items-center gap-1">
                            <Briefcase size={10} /> {row.service_requested}
                        </div>
                    )}
                </div>
            )
        },
        {
            header: 'Consultant',
            accessor: 'assigned_to_label',
            render: (row) => (
                <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 italic">
                    {row.assigned_to_label || 'Unassigned'}
                </div>
            )
        },
        {
            header: 'Stage',
            accessor: 'status',
            render: (row) => (
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(row.status || 'New')}`}>
                    {row.status || 'New'}
                </span>
            )
        },
        {
            header: 'Actions',
            accessor: 'actions',
            align: 'right',
            render: (row) => (
                <div className="flex justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        icon={Edit}
                        onClick={() => navigate(`/crm/opportunities/edit/${row.opportunity_id || row.id}`)}
                        className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    />
                    <Button
                        variant="ghost"
                        size="sm"
                        icon={Trash2}
                        onClick={() => handleDelete(row.opportunity_id || row.id)}
                        className="text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    />
                </div>
            )
        }
    ];

    if (isLoading) return <div className="flex justify-center items-center h-screen"><LoadingSpinner /></div>;
    if (isError) return <div className="p-8 text-red-600">Error loading price inquiries: {error.message}</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950 p-6">
            {/* Header Section with Gradient */}
            <div className="mb-8 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl blur-2xl opacity-20 dark:opacity-30 animate-pulse"></div>
                <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-6 transition-all duration-300 hover:shadow-indigo-500/20 hover:shadow-3xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                                <Briefcase className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    Price Inquiries
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">Manage your sales pipeline and deals</p>
                            </div>
                        </div>
                        <Button
                            variant="primary"
                            icon={Plus}
                            onClick={() => navigate('/crm/opportunities/create')}
                            className="px-6 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                            New Price Inquiry
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-5 transition-all duration-300 hover:shadow-xl hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Price Inquiries</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{opportunityData.length}</p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-lg">
                                <Briefcase className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-5 transition-all duration-300 hover:shadow-xl hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Value</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                    {formatCurrency(opportunityData.reduce((sum, opp) => sum + (opp.expected_revenue || 0), 0))}
                                </p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 rounded-lg">
                                <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-5 transition-all duration-300 hover:shadow-xl hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Deals</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                    {opportunityData.filter(o => !['Closed Won', 'Closed Lost'].includes(o.status)).length}
                                </p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg">
                                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-5 transition-all duration-300 hover:shadow-xl hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Won Deals</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                    {opportunityData.filter(o => o.status === 'Closed Won').length}
                                </p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-lg">
                                <Calendar className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 rounded-xl blur-2xl opacity-10 dark:opacity-20"></div>
                <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-5">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 w-5 h-5 transition-colors duration-200" />
                            <input
                                type="text"
                                placeholder="Search price inquiries..."
                                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all duration-200 hover:border-indigo-300 dark:hover:border-indigo-600 text-gray-900 dark:text-white"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                        <div className="w-full md:w-56 relative group">
                            <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-500 w-5 h-5 transition-colors duration-200 pointer-events-none" />
                            <select
                                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none transition-all duration-200 hover:border-purple-300 dark:hover:border-purple-600 appearance-none text-gray-900 dark:text-white"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Stages</option>
                                <option value="New">New</option>
                                <option value="Qualified">Qualified</option>
                                <option value="Proposal">Proposal</option>
                                <option value="Negotiation">Negotiation</option>
                                <option value="Closed Won">Closed Won</option>
                                <option value="Closed Lost">Closed Lost</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table Section */}
            <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 rounded-2xl blur-2xl opacity-10 dark:opacity-20"></div>
                <div className="relative backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 overflow-hidden transition-all duration-300">
                    <Table
                        data={filteredOpportunities}
                        columns={columns}
                        emptyMessage="No price inquiries found."
                    />
                </div>
            </div>
            {alert && <Alert {...alert} onClose={() => setAlert(null)} />}
        </div>
    );
};

export default OpportunityList;
