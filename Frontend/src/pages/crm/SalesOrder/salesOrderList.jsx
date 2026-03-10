import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, PlusCircle, Filter, Edit, Trash2, Calendar, DollarSign, MapPin, Sparkles, Layout, ChevronRight, Package, Box, Briefcase, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/ui/Button';
import Table from '../../../components/ui/Table';
import { useOrders, useDeleteOrder } from '../hooks/useOrders';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const getStatusBadge = (status) => {
    switch (status) {
        case 'Confirmed': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800';
        case 'Shipped': return 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-100 dark:border-blue-800';
        case 'Pending': return 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-100 dark:border-amber-800';
        case 'Delivered': return 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-100 dark:border-purple-800';
        case 'Cancelled': return 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800';
        default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
};

const formatCurrency = (amount) =>
    parseFloat(amount).toLocaleString('en-ET', { style: 'currency', currency: 'ETB' });

const formatDate = (dateString) =>
    dateString ? new Date(dateString).toLocaleDateString() : 'N/A';

// --- Mobile Order Card Component ---
const OrderCard = ({ order, handleDelete, navigate }) => {
    const statusClass = getStatusBadge(order.status);

    return (
        <motion.div
            whileHover={{ y: -4 }}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2rem] border border-white/40 dark:border-slate-700 shadow-xl overflow-hidden cursor-pointer group transition-all duration-300"
            onClick={() => navigate(`/crm/orders/${order.order_id}`)}
        >
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wider">#{order.order_id}</span>
                            <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase tracking-wider ${statusClass}`}>
                                {order.status}
                            </span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors uppercase italic tracking-tight">{order.customer_name || 'N/A'}</h3>
                    </div>
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl">
                        <Box size={20} />
                    </div>
                </div>

                <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm">
                        <DollarSign size={16} className="text-emerald-500" />
                        <span className="font-bold text-slate-900 dark:text-white text-lg">{formatCurrency(order.total_amount)}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar size={14} />
                        <span className="font-medium">Placed: {formatDate(order.order_date)}</span>
                    </div>

                    <div className="flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                        <span className="truncate">{order.delivery_address || 'Address N/A'}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                    {order.status === 'Confirmed' && (
                        <>
                            <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/projects/new?salesOrderId=${order.order_id}`); }}
                                className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                            >
                                <Briefcase size={16} />
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/inventory/fulfillment?orderId=${order.order_id}`); }}
                                className="p-2.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"
                            >
                                <Truck size={16} />
                            </button>
                        </>
                    )}
                    <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/crm/orders/edit/${order.order_id}`); }}
                        className="p-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all"
                    >
                        <Edit size={16} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/crm/orders/${order.order_id}`); }}
                        className="p-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                    >
                        <Search size={16} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(order.order_id); }}
                        className="p-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-rose-600 hover:text-white transition-all"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default function SalesOrderList() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    const { data: ordersResponse, isLoading, isError, error } = useOrders();
    const deleteOrderMutation = useDeleteOrder();

    const filteredOrders = useMemo(() => {
        if (!ordersResponse?.data) return [];
        return ordersResponse.data.filter(order => {
            const matchesSearch = order.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (order.customer_name && order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesStatus = filterStatus === 'All' || order.status === filterStatus;
            return matchesSearch && matchesStatus;
        });
    }, [ordersResponse, searchTerm, filterStatus]);

    const handleDelete = (orderId) => {
        if (window.confirm(`Are you sure you want to delete order ${orderId}?`)) {
            deleteOrderMutation.mutate(orderId);
        }
    };

    const columns = [
        {
            header: 'ORDER REF',
            accessor: 'order_id',
            sortable: true,
            render: (row) => <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">#{row.order_id}</span>
        },
        {
            header: 'CUSTOMER ENTITY',
            accessor: 'customer_name',
            sortable: true,
            render: (row) => <span className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight italic">{row.customer_name}</span>
        },
        {
            header: 'ISSUE DATE',
            accessor: 'order_date',
            sortable: true,
            render: (row) => <span className="text-slate-500 dark:text-slate-400 font-medium">{formatDate(row.order_date)}</span>,
        },
        {
            header: 'DESTINATION',
            accessor: 'delivery_address',
            render: (row) => <span className="text-slate-500 dark:text-slate-400 italic truncate max-w-[200px] block">{row.delivery_address || '—'}</span>,
            className: "hidden xl:table-cell"
        },
        {
            header: 'STATUS',
            accessor: 'status',
            render: (row) => (
                <span className={`px-3 py-1 inline-flex text-[10px] font-bold rounded-full border border-current uppercase tracking-wider shadow-sm ${getStatusBadge(row.status)}`}>
                    {row.status}
                </span>
            ),
        },
        {
            header: 'TOTAL VALUE',
            accessor: 'total_amount',
            sortable: true,
            render: (row) => (
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(row.total_amount)}</span>
            ),
        },
        {
            header: 'ACTIONS',
            accessor: 'actions',
            render: (row) => (
                <div className="flex justify-end gap-2">
                    {row.status === 'Confirmed' && (
                        <>
                            <button
                                onClick={() => navigate(`/projects/new?salesOrderId=${row.order_id}`)}
                                title="Create Production Project"
                                className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                            >
                                <Briefcase size={16} />
                            </button>
                            <button
                                onClick={() => navigate(`/inventory/fulfillment?orderId=${row.order_id}`)}
                                title="Quick Fulfill from Stock"
                                className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                            >
                                <Truck size={16} />
                            </button>
                        </>
                    )}
                    <button
                        onClick={() => navigate(`/crm/orders/edit/${row.order_id}`)}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                    >
                        <Edit size={16} />
                    </button>
                    <button
                        onClick={() => navigate(`/crm/orders/${row.order_id}`)}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-800 dark:hover:bg-slate-100 dark:hover:text-slate-900 hover:text-white transition-all shadow-sm"
                    >
                        <Search size={16} />
                    </button>
                    <button
                        onClick={() => handleDelete(row.order_id)}
                        disabled={deleteOrderMutation.isPending && deleteOrderMutation.variables === row.order_id}
                        className="p-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition-all shadow-sm disabled:opacity-50"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
            <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-indigo-100 dark:bg-indigo-900/10 blur-3xl opacity-50 animate-pulse pointer-events-none z-0"></div>
            <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-100 dark:bg-blue-900/10 blur-3xl opacity-50 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
                <header className="mb-10">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2.5 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/20">
                                    <ShoppingCart size={28} />
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    Sales <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Order Hub</span>
                                </h1>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl font-medium">
                                Orchestrate your fulfillment cycle. Manage and track high-priority orders with real-time intelligence.
                            </p>
                        </motion.div>

                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/crm/orders/create')}
                            className="group flex items-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-[2rem] shadow-xl shadow-blue-200 dark:shadow-blue-900/40 hover:shadow-2xl transition-all duration-300"
                        >
                            <PlusCircle size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            <span>Initialize New Order</span>
                            <Sparkles size={16} className="ml-1 animate-pulse" />
                        </motion.button>
                    </div>
                </header>

                {/* Filters Container */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-[2.5rem] p-6 lg:p-8 mb-8"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-xl text-slate-600 dark:text-slate-400">
                            <Filter size={18} />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 italic">Advanced Logistics Filter</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Search Registry</label>
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search ID or Client..."
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Fulfillment Status</label>
                            <div className="relative">
                                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <select
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium appearance-none cursor-pointer"
                                    value={filterStatus}
                                    onChange={e => setFilterStatus(e.target.value)}
                                >
                                    <option value="All">All Cycles</option>
                                    <option value="Pending">Pending Fulfillment</option>
                                    <option value="Confirmed">Confirmed Orders</option>
                                    <option value="Shipped">In Transit</option>
                                    <option value="Delivered">Finalized / Delivered</option>
                                    <option value="Cancelled">Voided / Cancelled</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Table/Card View Container */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-[2.5rem] overflow-hidden"
                >
                    {isLoading ? (
                        <div className="py-20 flex justify-center"><LoadingSpinner size="lg" /></div>
                    ) : isError ? (
                        <div className="py-20 text-center text-rose-500 font-bold uppercase tracking-tight">Sync Failure: {error.message}</div>
                    ) : (
                        <>
                            <div className="hidden lg:block">
                                <Table
                                    columns={columns}
                                    data={filteredOrders}
                                    noDataMessage="No records found in current segment."
                                    pageSizeOptions={[10, 25, 50]}
                                    onRowClick={(row) => navigate(`/crm/orders/${row.order_id}`)}
                                />
                            </div>
                            <div className="lg:hidden p-6 space-y-6">
                                {filteredOrders.length > 0 ? (
                                    filteredOrders.map((order) => (
                                        <OrderCard
                                            key={order.order_id}
                                            order={order}
                                            handleDelete={handleDelete}
                                            navigate={navigate}
                                        />
                                    ))
                                ) : (
                                    <div className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs italic">
                                        Empty Segment
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </motion.div>
            </main>
        </div>
    );
}