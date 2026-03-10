import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	ShoppingCart, User, Calendar, Info, Truck, Receipt, FileText, History, Settings, DollarSign, Plus, Edit, Printer, AlertCircle, ArrowLeft, Sparkles, Clock, MapPin, CheckCircle2, Building2, Package, Layers, Activity, ClipboardList
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import PaymentEntryModal from './PaymentEntryModal';
import ChangeRequestModal from './ChangeRequestModal';
import CancellationRequestModal from './CancellationRequestModal';
import { useOrder, exportOrderPDF } from '../hooks/useOrders';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import OverviewTab from './detailsComponents/OverviewTab';
import PaymentsTab from './detailsComponents/PaymentsTab';
import DocumentsTab from './detailsComponents/DocumentsTab';
import TimelineTab from './detailsComponents/TimelineTab';
import ChangeRequestsTab from './detailsComponents/ChangeRequestsTab';
import StatusBadge from './detailsComponents/StatusBadge';

export default function SalesOrderDetailRefactored() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [tab, setTab] = useState('overview');
	const [showPaymentModal, setShowPaymentModal] = useState(false);
	const [showChangeModal, setShowChangeModal] = useState(false);
	const [showCancelModal, setShowCancelModal] = useState(false);
	const [isExporting, setIsExporting] = useState(false);

	const { data: orderResponse, isLoading, isError, error } = useOrder(id);
	const order = orderResponse?.data;

	const tabs = [
		{ id: 'overview', name: 'Engagement Overview', icon: Info },
		{ id: 'payments', name: 'Financial Records', icon: Receipt },
		{ id: 'documents', name: 'Document Vault', icon: FileText },
		{ id: 'timeline', name: 'Activity Log', icon: History },
		{ id: 'change-requests', name: 'Control Center', icon: Settings },
	];

	const handleAddPayment = () => {
		setShowPaymentModal(false);
		// Refresh handled by hook
	};

	if (isLoading) {
		return (
			<div className="flex flex-col justify-center items-center h-[70vh] space-y-4">
				<LoadingSpinner size="lg" />
				<p className="text-slate-500 animate-pulse font-medium">Loading Order Details...</p>
			</div>
		);
	}

	if (isError || !order) {
		return (
			<div className="flex flex-col items-center justify-center h-[70vh] p-6 text-center">
				<div className="bg-rose-500/10 p-4 rounded-full mb-4">
					<AlertCircle className="w-12 h-12 text-rose-500" />
				</div>
				<h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Order Resolution Failed</h2>
				<p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">{error?.message || 'The requested order could not be retrieved from the system.'}</p>
				<Button onClick={() => navigate('/crm/orders')} className="bg-slate-800 hover:bg-slate-900 text-white px-8">Return to Orders</Button>
			</div>
		);
	}

	const subtotal = (order.items || []).reduce((acc, item) => acc + (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0), 0);
	const couponDiscount = parseFloat(order.coupon_discount_amount || 0);
	const totalOrderValue = parseFloat(order.total_amount) || Math.max(0, subtotal - couponDiscount);
	const totalPaid = (order.payments || []).reduce((acc, payment) => acc + parseFloat(payment.amount || 0), 0);
	const outstandingBalance = totalOrderValue - totalPaid;

	return (
		<div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit">
			{/* Dynamic Header */}
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
				<motion.div
					initial={{ opacity: 0, x: -20 }}
					animate={{ opacity: 1, x: 0 }}
					className="relative"
				>
					<div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full" />
					<div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
						<Button
							variant="secondary"
							size="sm"
							onClick={() => navigate('/crm/orders')}
							className="p-2 h-auto hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg group"
						>
							<ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
						</Button>
						<span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
							<ClipboardList className="w-3 h-3 text-indigo-500" />
							Order #{order.order_id}
						</span>
					</div>
					<h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
						{order.customer_name || 'Sales Order'}
						<Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
					</h1>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, scale: 0.9 }}
					animate={{ opacity: 1, scale: 1 }}
					className="flex items-center gap-3"
				>
					<Button
						onClick={() => navigate(`/crm/orders/edit/${order.order_id}`)}
						className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/20 px-6 h-12 rounded-xl group transition-all duration-300"
					>
						<Edit className="w-4 h-4 mr-2" />
						Modify Order
					</Button>
					<Button
						variant="secondary"
						onClick={async () => {
							setIsExporting(true);
							try {
								await exportOrderPDF(order.order_id);
							} catch (err) {
								alert('Failed to generate PDF.');
							} finally {
								setIsExporting(false);
							}
						}}
						disabled={isExporting}
						className="border-2 border-purple-500/20 text-purple-600 hover:bg-purple-500/10 h-12 rounded-xl"
					>
						<Printer className="w-4 h-4" />
					</Button>
					<Button
						onClick={() => setShowPaymentModal(true)}
						className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20 px-6 h-12 rounded-xl"
					>
						<Plus className="w-4 h-4 mr-2" />
						Record Payment
					</Button>
				</motion.div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
				{/* Identity & Status Sidebar */}
				<div className="lg:col-span-4 space-y-6">
					<Card className="p-6 rounded-[2.5rem] bg-white dark:bg-indigo-700 shadow-2xl shadow-indigo-500/10 dark:shadow-indigo-700/20 border-2 border-indigo-100 dark:border-transparent overflow-hidden relative">
						<div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100 dark:bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
						<div className="relative z-10">
							<div className="flex items-center gap-4 mb-8">
								<div className="w-16 h-16 rounded-[1.25rem] bg-indigo-100 dark:bg-white/10 backdrop-blur-md flex items-center justify-center shadow-lg">
									<ShoppingCart className="w-8 h-8 text-indigo-600 dark:text-white" />
								</div>
								<div>
									<p className="text-indigo-500 dark:text-white/80 text-xs font-black uppercase tracking-[0.2em]">Sales Order</p>
									<h2 className="text-xl font-bold truncate leading-tight text-slate-900 dark:text-white">{order.order_id}</h2>
									<p className="text-slate-500 dark:text-white/70 text-xs font-mono">REF: SF-{order.order_id}</p>
								</div>
							</div>

							<div className="space-y-4">
								<div className="bg-indigo-50 dark:bg-white/5 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-indigo-100 dark:border-white/5">
									<div className="flex items-center gap-3">
										<div className="p-2 rounded-lg bg-indigo-100 dark:bg-white/10"><Activity className="w-4 h-4 text-indigo-600 dark:text-white" /></div>
										<span className="text-sm font-bold text-slate-700 dark:text-white/90">Order Status</span>
									</div>
									<span className="text-sm font-black uppercase tracking-widest text-indigo-600 dark:text-white">{order.status}</span>
								</div>

								<div className="bg-indigo-50 dark:bg-white/5 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-indigo-100 dark:border-white/5">
									<div className="flex items-center gap-3">
										<div className="p-2 rounded-lg bg-indigo-100 dark:bg-white/10"><DollarSign className="w-4 h-4 text-indigo-600 dark:text-white" /></div>
										<span className="text-sm font-bold text-slate-700 dark:text-white/90">Total Value</span>
									</div>
									<span className="text-sm font-black uppercase tracking-widest text-indigo-600 dark:text-white">{totalOrderValue.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' })}</span>
								</div>
							</div>
						</div>
					</Card>

					<Card className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
						<h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 flex items-center gap-2">
							<Info className="w-4 h-4" /> Order Information
						</h3>

						<div className="space-y-4">
							<div className="flex items-start gap-4">
								<div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400"><Building2 className="w-5 h-5" /></div>
								<div>
									<p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Customer</p>
									<p className="text-sm font-bold text-slate-700 dark:text-slate-200">{order.customer_name || 'N/A'}</p>
								</div>
							</div>

							<div className="flex items-start gap-4">
								<div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400"><Calendar className="w-5 h-5" /></div>
								<div>
									<p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Order Date</p>
									<p className="text-sm font-bold text-slate-700 dark:text-slate-200">
										{new Date(order.order_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
									</p>
								</div>
							</div>

							<div className="flex items-start gap-4">
								<div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400"><Truck className="w-5 h-5" /></div>
								<div>
									<p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Delivery Date</p>
									<p className="text-sm font-bold text-slate-700 dark:text-slate-200">
										{order.delivery_date ? new Date(order.delivery_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not Set'}
									</p>
								</div>
							</div>

							{totalPaid > 0 && (
								<div className="flex items-start gap-4">
									<div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="w-5 h-5" /></div>
									<div>
										<p className="text-[10px] uppercase font-black text-emerald-500 tracking-wider">Paid Amount</p>
										<p className="text-sm font-bold text-slate-700 dark:text-slate-200">{totalPaid.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' })}</p>
									</div>
								</div>
							)}
						</div>

					</Card>
				</div>

				{/* Main Content Panel */}
				<div className="lg:col-span-8 space-y-8">
					{/* Financial Summary */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<Card className="p-6 rounded-[2rem] bg-white dark:bg-emerald-600 shadow-xl shadow-emerald-500/10 dark:shadow-emerald-600/20 border-2 border-emerald-100 dark:border-transparent flex items-center justify-between overflow-hidden relative group">
							<div className="absolute top-0 right-0 w-24 h-24 bg-emerald-100 dark:bg-white/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
							<div className="relative z-10">
								<p className="text-emerald-600 dark:text-white/80 text-[10px] font-black uppercase tracking-widest mb-1">Total Paid</p>
								<div className="flex items-baseline gap-1">
									<span className="text-4xl font-black text-slate-900 dark:text-white">{totalPaid.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' })}</span>
								</div>
							</div>
							<div className="relative z-10 w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-white/10 backdrop-blur-md flex items-center justify-center">
								<CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-white" />
							</div>
						</Card>

						<Card className={`p-6 rounded-[2rem] shadow-xl flex items-center justify-between overflow-hidden relative group ${outstandingBalance > 0 ? 'bg-white dark:bg-rose-600 border-2 border-rose-100 dark:border-transparent shadow-rose-500/10 dark:shadow-rose-600/20' : 'bg-white dark:bg-slate-600 border-2 border-slate-100 dark:border-transparent shadow-slate-500/10 dark:shadow-slate-600/20'}`}>
							<div className={`absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700 ${outstandingBalance > 0 ? 'bg-rose-100 dark:bg-white/5' : 'bg-slate-100 dark:bg-white/5'}`} />
							<div className="relative z-10">
								<p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${outstandingBalance > 0 ? 'text-rose-600 dark:text-white/80' : 'text-slate-600 dark:text-white/80'}`}>Outstanding Balance</p>
								<div className="flex items-baseline gap-1">
									<span className="text-4xl font-black text-slate-900 dark:text-white">{outstandingBalance.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' })}</span>
								</div>
							</div>
							<div className={`relative z-10 w-12 h-12 rounded-2xl backdrop-blur-md flex items-center justify-center ${outstandingBalance > 0 ? 'bg-rose-100 dark:bg-white/10' : 'bg-slate-100 dark:bg-white/10'}`}>
								<AlertCircle className={`w-6 h-6 ${outstandingBalance > 0 ? 'text-rose-600 dark:text-white' : 'text-slate-600 dark:text-white'}`} />
							</div>
						</Card>
					</div>

					{/* Tabs Section */}
					<Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
						<div className="flex items-center justify-between mb-8">
							<div>
								<h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Order Details</h2>
								<p className="text-slate-500 text-sm font-medium">Comprehensive order information and activity</p>
							</div>
							<div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400">
								<ClipboardList className="w-6 h-6" />
							</div>
						</div>

						{/* Tab Navigation */}
						<nav className="flex gap-2 mb-8 overflow-x-auto scrollbar-hide">
							{tabs.map((t) => (
								<button
									key={t.id}
									onClick={() => setTab(t.id)}
									className={`flex items-center gap-2 px-6 py-3 rounded-[1.5rem] text-sm font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${tab === t.id
										? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
										: 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
										}`}
								>
									<t.icon size={16} />
									{t.name}
								</button>
							))}
						</nav>

						{/* Tab Content */}
						<div>
							<AnimatePresence mode="wait">
								<motion.div
									key={tab}
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -10 }}
									transition={{ duration: 0.3 }}
								>
									{tab === 'overview' && <OverviewTab orderData={{ ...order, orderItems: order.items || [], special_instructions: order.notes }} />}
									{tab === 'payments' && <PaymentsTab orderData={{ ...order, payments: order.payments || [] }} onRecordPayment={() => setShowPaymentModal(true)} />}
									{tab === 'documents' && <DocumentsTab orderData={{ ...order, documents: order.documents || [] }} />}
									{tab === 'timeline' && <TimelineTab orderData={order} />}
									{tab === 'change-requests' && (
										<ChangeRequestsTab
											orderData={order}
											onInitiateChangeRequest={() => setShowChangeModal(true)}
											onInitiateCancellationRequest={() => setShowCancelModal(true)}
										/>
									)}
								</motion.div>
							</AnimatePresence>
						</div>
					</Card>
				</div>
			</div>

			{/* Premium Modals Overlay */}
			<AnimatePresence>
				{showPaymentModal && (
					<PaymentEntryModal
						orderId={order.order_id}
						onClose={() => setShowPaymentModal(false)}
						onAddPayment={handleAddPayment}
					/>
				)}
				{showChangeModal && (
					<ChangeRequestModal
						onClose={() => setShowChangeModal(false)}
						onSubmit={handleAddPayment}
					/>
				)}
				{showCancelModal && (
					<CancellationRequestModal
						onClose={() => setShowCancelModal(false)}
						onSubmit={handleAddPayment}
					/>
				)}
			</AnimatePresence>
		</div>
	);
}