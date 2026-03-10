// src/pages/crm/Quotes.jsx
import { useMemo, useState } from 'react';
import { useQuotes, useDeleteQuote } from '../hooks/useQuotes';
import Button from '../../../components/ui/Button';
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import Table from '../../../components/ui/Table';
import { FileText, Edit, Trash2, User, ClipboardCheck, Package, Tag, Percent, Handshake, Truck, DollarSign, Calendar, Eye, Plus, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';


const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
        case 'accepted':
        case 'approved':
            return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800';
        case 'rejected':
            return 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800';
        case 'sent':
            return 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-100 dark:border-blue-800';
        case 'revised':
            return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800';
        case 'draft':
        default:
            return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
};

const formatCurrency = (val) => {
    if (val == null) return 'N/A';
    const num = Number(val) || 0;
    return num.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' });
};

// --- Mobile Quote Card Component ---
const QuoteCard = ({ quote, redirectToEditPage, handleDelete, redirectToView }) => {
    const statusClass = getStatusBadge(quote.status);

    return (
        <div
            className="group relative bg-white/60 dark:bg-slate-800/40 backdrop-blur-xl rounded-3xl p-6 border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 transition-all hover:scale-[1.02] cursor-pointer overflow-hidden"
            onClick={() => redirectToView(quote.quote_id)}
        >
            {/* Decorative accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -mr-10 -mt-10" />

            <div className="relative flex justify-between items-start mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <FileText size={14} className="text-blue-500" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Proposal ID</span>
                    </div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                        #{quote.quote_id}
                    </h3>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-sm ${statusClass}`}>
                    {quote.status}
                </div>
            </div>

            <div className="space-y-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm text-indigo-500">
                        <User size={18} />
                    </div>
                    <div className="min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Stakeholder</span>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate block italic">
                            {quote.customer_name || 'Generic Entity'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm text-blue-500">
                        <Handshake size={18} />
                    </div>
                    <div className="min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Engagement Path</span>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate block italic">
                            {quote.service_inquired || 'Standard Service'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-end justify-between pt-6 border-t border-slate-100 dark:border-slate-700/50">
                <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Financial Valuation</span>
                    <span className="text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tighter italic">
                        {formatCurrency(quote.total_amount)}
                    </span>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={(e) => { e.stopPropagation(); redirectToEditPage(quote.quote_id); }}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl transition-all hover:scale-110 active:scale-90"
                    >
                        <Edit size={16} className="text-blue-500" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(quote.quote_id); }}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl transition-all hover:scale-110 active:scale-90"
                    >
                        <Trash2 size={16} className="text-rose-500" />
                    </button>
                </div>
            </div>
        </div>
    );
};
// --- End Mobile Quote Card Component ---


const Quotes = () => {
    const navigate = useNavigate();
    const { data: response, isLoading, isError, error } = useQuotes();
    const quotes = response?.data || [];

    // Filter state
    const [filters, setFilters] = useState({
        search: '',
        status: 'All',
        service: 'All',
        from: '',
        to: ''
    });

    const handleFilterChange = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

    const uniqueStatuses = useMemo(() => {
        return [...new Set(quotes.map(q => q.status).filter(Boolean))];
    }, [quotes]);

    const uniqueServices = useMemo(() => {
        return [...new Set(quotes.map(q => q.service_inquired).filter(Boolean))];
    }, [quotes]);

    const filteredQuotes = useMemo(() => {
        if (!quotes) return [];
        return quotes.filter(q => {
            // Search across quote_id, service, customer_name
            if (filters.search) {
                const s = filters.search.toString().toLowerCase();
                const matchId = String(q.quote_id).toLowerCase().includes(s);
                const matchService = (q.service_inquired || '').toLowerCase().includes(s);
                const matchCustomer = (q.customer_name || '').toLowerCase().includes(s);
                if (!(matchId || matchService || matchCustomer)) return false;
            }
            if (filters.status && filters.status !== 'All' && q.status !== filters.status) return false;
            if (filters.service && filters.service !== 'All' && (q.service_inquired || '') !== filters.service) return false;
            if (filters.from) {
                const fromDate = new Date(filters.from);
                const exp = q.expiration_date ? new Date(q.expiration_date) : null;
                if (!exp || exp < fromDate) return false;
            }
            if (filters.to) {
                const toDate = new Date(filters.to);
                const exp = q.expiration_date ? new Date(q.expiration_date) : null;
                if (!exp || exp > toDate) return false;
            }
            return true;
        });
    }, [quotes, filters]);

    // Use the useDeleteQuote hook for actual delete functionality
    const deleteQuoteMutation = useDeleteQuote();
    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this quote?')) {
            deleteQuoteMutation.mutate({ quoteId: id });
        }
    };

    const redirectToEditPage = (quoteId) => {
        navigate(`/crm/quotes/edit/${quoteId}`);
    };

    const redirectToView = (quoteId) => {
        navigate(`/crm/quotes/${quoteId}`);
    };

    const redirectToCreateOrder = (quote) => {
        // Pass customer name + quote id + lead id (if available) in location state
        navigate('/crm/orders/create', { state: { customer: quote.customer_name || quote.customer || '', quote_id: quote.quote_id, lead_id: quote.lead_id || quote.leadId || '' } });
    };


    const columns = useMemo(() => [
        {
            header: 'Quote ID',
            accessor: 'quote_id',
            sortable: true
        },
        {
            header: <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300"><Handshake className="w-4 h-4" /> Service</span>,
            accessor: 'service_inquired',
            sortable: true
        },
        {
            header: <span className="flex items-center justify-center gap-2 text-gray-700 dark:text-gray-300"><ClipboardCheck className="w-4 h-4" /> Status</span>,
            accessor: 'status',
            sortable: true,
            render: (quote) => (
                <div className="text-center">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(quote.status)}`}>
                        {quote.status}
                    </span>
                </div>
            )
        },
        {
            header: <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300"><DollarSign className="w-4 h-4" /> Total Amount</span>,
            accessor: 'total_amount',
            sortable: true,
            render: (quote) => (
                <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(quote.total_amount)}
                </div>
            )
        },
        {
            header: <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300"><Calendar className="w-4 h-4" /> Expires</span>,
            accessor: 'expiration_date',
            sortable: true,
            className: "hidden md:table-cell",
            render: (quote) => (
                <span className="text-gray-900 dark:text-gray-100">{quote.expiration_date ? new Date(quote.expiration_date).toLocaleDateString() : 'N/A'}</span>
            )
        },
        // These terms columns are verbose and better suited for desktop/view pages
        {
            header: <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300"><Handshake className="w-4 h-4" /> Payment Terms</span>,
            accessor: 'payment_terms',
            sortable: true,
            className: "hidden xl:table-cell" // Hide until extra large screens
        },
        {
            header: <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300"><Truck className="w-4 h-4" /> Delivery Terms</span>,
            accessor: 'delivery_terms',
            sortable: true,
            className: "hidden xl:table-cell" // Hide until extra large screens
        },
        {
            header: 'Actions',
            render: (quote) => (
                <div className="flex justify-center items-center gap-2">
                    <Button
                        onClick={(e) => { e.stopPropagation(); redirectToView(quote.quote_id); }}
                        variant="ghost" size="sm" icon={Eye} iconOnly
                        className="text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                        aria-label="View quote"
                    />
                    <Button
                        onClick={(e) => { e.stopPropagation(); redirectToEditPage(quote.quote_id); }}
                        variant="ghost" size="sm" icon={Edit} iconOnly
                        className="text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-gray-700"
                        aria-label="Edit quote"
                    />
                    <Button
                        onClick={(e) => { e.stopPropagation(); handleDelete(quote.quote_id); }}
                        variant="ghost" size="sm" icon={Trash2} iconOnly
                        className="text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-gray-700"
                        aria-label="Delete quote"
                    />
                    <Button
                        onClick={(e) => { e.stopPropagation(); redirectToCreateOrder(quote); }}
                        variant="ghost" size="sm" icon={ShoppingCart} iconOnly
                        className="text-indigo-600 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-gray-700"
                        aria-label="Create order from quote"
                    />
                </div>
            )
        }
    ], [redirectToEditPage, handleDelete]);

    // Filter bar JSX placed in render lower down — no change to columns

    const loadingErrorClass = "min-h-screen flex items-center justify-center p-8 text-xl font-semibold";

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <LoadingSpinner size="lg" />
            </div>
        );
    }
    if (isError) {
        return <div className={`${loadingErrorClass} bg-red-50 text-red-600 dark:bg-gray-900 dark:text-red-400`}>Error: {error.message}</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-all duration-300 pb-20 overflow-hidden">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-[120%] bg-gradient-to-b from-blue-50 to-white dark:from-slate-800 dark:to-slate-950 pointer-events-none z-0"></div>
            <div className="absolute -top-[10%] -right-[5%] w-[50%] h-[50%] rounded-full bg-blue-400/10 blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute top-[15%] -left-[5%] w-[40%] h-[40%] rounded-full bg-indigo-400/10 blur-[120px] pointer-events-none z-0"></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
                {/* Page Header */}
                <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[2rem] border border-white/50 dark:border-slate-700 shadow-xl text-blue-600">
                            <FileText size={32} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                                    Quote Registry
                                </h1>
                                <div className="hidden sm:block px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-200 dark:border-blue-800">
                                    {filteredQuotes.length} Proposals
                                </div>
                            </div>
                            <p className="text-slate-500 font-medium text-xs italic flex items-center gap-2 uppercase tracking-widest">
                                <ClipboardCheck size={14} className="text-blue-500" /> Strategic Procurement & Valuation Control
                            </p>
                        </div>
                    </div>

                    <Button
                        onClick={() => navigate("/crm/quotes/new")}
                        variant="primary"
                        size="lg"
                        icon={Plus}
                        className="rounded-2xl shadow-xl shadow-blue-200 dark:shadow-blue-900/40 px-8 py-4 font-black uppercase tracking-widest text-xs italic hover:scale-105 transition-transform"
                    >
                        New Proposal
                    </Button>
                </header>

                {/* Glassmorphic Filter Bar */}
                <div className="mb-12 bg-white/40 dark:bg-slate-800/30 backdrop-blur-3xl border border-white/50 dark:border-slate-700/50 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                        <div className="lg:col-span-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Global Intelligence Search</label>
                            <div className="relative group">
                                <input
                                    type="text"
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    placeholder="Quote ID, service, or customer..."
                                    className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-5 py-4 text-sm font-bold placeholder:slate-400 focus:ring-2 focus:ring-blue-500 transition-all shadow-sm group-hover:border-blue-400"
                                />
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Lifecycle</label>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                            >
                                <option>All Status</option>
                                {uniqueStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div className="lg:col-span-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Path</label>
                            <select
                                value={filters.service}
                                onChange={(e) => handleFilterChange('service', e.target.value)}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                            >
                                <option>All Services</option>
                                {uniqueServices.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div className="lg:col-span-4 flex gap-4">
                            <div className="flex-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Threshold From</label>
                                <input type="date" value={filters.from} onChange={(e) => handleFilterChange('from', e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-4 text-[10px] font-bold" />
                            </div>
                            <div className="pb-1">
                                <button
                                    onClick={() => setFilters({ search: '', status: 'All', service: 'All', from: '', to: '' })}
                                    className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 hover:text-rose-500 transition-colors shadow-sm"
                                    title="Reset Logic"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700/50 rounded-[2.5rem] shadow-2xl overflow-hidden">
                    <Table
                        columns={columns}
                        data={filteredQuotes ?? []}
                        onRowDoubleClick={(quote) => redirectToEditPage(quote.quote_id)}
                        noDataMessage="No Proposals Found in Registry"
                    />
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
                    {filteredQuotes && filteredQuotes.length > 0 ? (
                        filteredQuotes.map((quote) => (
                            <QuoteCard
                                key={quote.quote_id}
                                quote={quote}
                                redirectToEditPage={redirectToEditPage}
                                handleDelete={handleDelete}
                                redirectToView={redirectToView}
                            />
                        ))
                    ) : (
                        <div className="col-span-full bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700/50 rounded-[2.5rem] p-12 text-center shadow-xl">
                            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-4 text-slate-400">
                                <Eye size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Registry Empty</h3>
                            <p className="text-sm text-slate-500">Adjust keywords or constraints.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Quotes;
