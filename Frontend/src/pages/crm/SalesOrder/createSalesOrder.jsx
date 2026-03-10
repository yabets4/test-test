import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	ShoppingCart, User, Handshake, MapPin, UserCog, Package, Plus,
	MinusCircle, ClipboardList, CheckCircle, DollarSign, Hash, Quote,
	Sparkles, ArrowLeft, Trash2, Box, Info, Target, ShieldCheck,
	Briefcase, Truck, ArrowRight, Paperclip, FileText
} from 'lucide-react';
import { useCreateOrder, useOrder, useUpdateOrder, useLeadsWithQuotesForOrder } from '../hooks/useOrders';
import { useProductsList } from '../../ProductDesignManagement/hooks/useProducts';
import { useFinishedGoodsList } from '../../inventory/hooks/useFinishedGoods';
import { useValidateCoupon } from '../../../hooks/useMarketing';
import Button from '../../../components/ui/Button';
import LoadingSpinner from "../../../components/ui/LoadingSpinner";



const GlassField = ({ label, icon: Icon, children, required, error }) => (
	<div className="space-y-2 group">
		<label className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 flex items-center gap-2 mb-1 pl-1">
			{Icon && <Icon size={14} className="text-blue-500" />}
			{label} {required && <span className="text-rose-500">*</span>}
		</label>
		<div className={`relative transition-all duration-300 ${error ? 'shake' : ''}`}>
			{children}
		</div>
	</div>
);

const InputField = ({ name, value, onChange, type = "text", placeholder, disabled, min, step, icon: Icon, required }) => (
	<GlassField label={name.replace(/([A-Z])/g, ' $1').trim()} icon={Icon} required={required}>
		<input
			type={type}
			name={name}
			value={value}
			onChange={onChange}
			placeholder={placeholder}
			disabled={disabled}
			min={min}
			step={step}
			className={`w-full px-6 py-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50 backdrop-blur-md text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-bold italic text-sm ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/60 dark:hover:bg-slate-900/60'}`}
		/>
	</GlassField>
);

const SelectField = ({ label, name, value, onChange, options, required, placeholder, icon: Icon, disabled, valueKey = 'value', labelKey = 'label' }) => (
	<GlassField label={label} icon={Icon} required={required}>
		<select
			name={name}
			value={value}
			onChange={onChange}
			disabled={disabled}
			className={`w-full px-6 py-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50 backdrop-blur-md text-slate-800 dark:text-slate-100 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-bold italic text-sm ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/60 dark:hover:bg-slate-900/60'}`}
		>
			<option value="" className="dark:bg-slate-900">{placeholder || `Select ${label}...`}</option>
			{options.map((opt, i) => (
				<option key={i} value={typeof opt === 'object' ? opt[valueKey] : opt} className="dark:bg-slate-900">
					{typeof opt === 'object' ? opt[labelKey] : opt}
				</option>
			))}
		</select>
		<div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
			<ArrowRight size={14} className="rotate-90" />
		</div>
	</GlassField>
);

const TextAreaField = ({ label, name, value, onChange, placeholder, rows = 3, icon: Icon, required }) => (
	<GlassField label={label} icon={Icon} required={required}>
		<textarea
			name={name}
			value={value}
			onChange={onChange}
			rows={rows}
			placeholder={placeholder}
			className="w-full px-6 py-4 rounded-[2rem] bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50 backdrop-blur-md text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-bold italic text-sm hover:bg-white/60 dark:hover:bg-slate-900/60"
		></textarea>
	</GlassField>
);

// --- Main Page Component ---

export default function CreateSalesOrder() {
	const navigate = useNavigate();
	const location = useLocation();
	const { id: orderId } = useParams();

	const { data: orderingEntities, isLoading: isEntitiesLoading } = useLeadsWithQuotesForOrder();

	const { data: orderResponse, isLoading: isOrderLoading } = useOrder(orderId);
	const orderData = orderResponse?.data || orderResponse;

	const createOrderMutation = useCreateOrder();
	const updateOrderMutation = useUpdateOrder();

	const isEditing = !!orderId;

	const [formData, setFormData] = useState({
		customer_id: '',
		quote_id: '',
		orderDate: new Date().toISOString().split('T')[0],
		billing_address: '',
		orderItems: [{ productId: '', name: '', quantity: 1, unit_price: 0, sku: '' }],
		attachments: [],
		specialInstructions: '',
		deliveryDate: '',
		assigned_to: '',
		opportunity_id: '',
		opportunity_name: '',
		total_amount: 0
	});

	const getCalculationBreakdown = () => {
		return {
			total: parseFloat(formData.total_amount || 0)
		};
	};


	const entities = useMemo(() => orderingEntities?.data || [], [orderingEntities]);

	const selectedEntity = useMemo(() => {
		if (!formData.customer_id) return null;
		return entities.find(e => e.id === formData.customer_id);
	}, [entities, formData.customer_id]);

	const availableQuotes = useMemo(() => {
		return selectedEntity?.quotes || [];
	}, [selectedEntity]);

	const quoteOptions = useMemo(() => {
		return availableQuotes.map(q => ({
			value: q.quote_id,
			label: q.title || q.service_inquired || `Proposal #${q.quote_id} - ${q.status}`
		}));
	}, [availableQuotes]);

	const { data: productsData } = useProductsList();
	const products = useMemo(() => productsData?.data || productsData || [], [productsData]);

	const { data: finishedGoodsData } = useFinishedGoodsList();
	const finishedGoods = useMemo(() => finishedGoodsData?.data || finishedGoodsData || [], [finishedGoodsData]);

	const getStockForProduct = (sku) => {
		const fg = finishedGoods.find(g => (g.product_code || g.sku) === sku);
		return fg ? parseFloat(fg.current_stock || fg.stock || 0) : 0;
	};

	const getProductInfo = (productId) => {
		return products.find(p => (p.id || p.product_id) === productId);
	};

	// Initialize form when entity changes
	useEffect(() => {
		if (formData.customer_id && selectedEntity) {
			setFormData(prev => ({
				...prev,
				billing_address: selectedEntity.address || '',
				quote_id: isEditing ? prev.quote_id : '',
			}));
		}
	}, [formData.customer_id, selectedEntity, isEditing]);

	// Initialize form when quote changes
	useEffect(() => {
		if (isEditing && orderData && formData.quote_id === orderData.quote_id) return; // Avoid overwriting if just loaded from edit
		if (formData.quote_id && availableQuotes.length) {
			const selectedQuote = availableQuotes.find(q => q.quote_id === formData.quote_id);
			if (selectedQuote) {
				setFormData(prev => ({
					...prev,
					billing_address: selectedQuote.billing_address || prev.billing_address || '',
					opportunity_id: selectedQuote.opportunity_id || '',
					opportunity_name: selectedQuote.opportunity_name || '',
					total_amount: selectedQuote.total_amount || 0,
					orderItems: (selectedQuote.items || []).map(item => {
						const product = products.find(p => p.sku === (item.sku || item.product_code));
						return {
							productId: product?.id || product?.product_id || '',
							name: item.name || item.product_name || '',
							sku: item.sku || item.product_code || product?.sku || '',
							quantity: Number(item.quantity ?? 1),
							unit_price: parseFloat(item.unit_price ?? 0)
						};
					}),
					attachments: []
				}));
			}
		}
	}, [formData.quote_id, availableQuotes, isEditing, orderData]);

	// Load Order Data for Editing
	useEffect(() => {
		if (isEditing && orderData) {
			const od = orderData;

			// Map lead_id to customer selection if needed, but we prefer customer_id
			// If the order has customer_id, use it. If only lead_id (legacy), try to map it.
			let customerId = od.customer_id;
			if (!customerId && od.lead_id) {
				// Try to find if this lead is in our customers list
				// (Assuming useCustomers returns converted leads/customers)
				customerId = od.lead_id;
			}

			setFormData(prev => ({
				...prev,
				customer_id: customerId || prev.customer_id,
				quote_id: od.quote_id || prev.quote_id,
				orderDate: od.order_date ? new Date(od.order_date).toISOString().slice(0, 10) : prev.orderDate,
				deliveryDate: od.delivery_date ? new Date(od.delivery_date).toISOString().slice(0, 10) : prev.deliveryDate,
				deliveryAddress: od.delivery_address || prev.deliveryAddress,
				deliveryAddress: od.delivery_address || prev.deliveryAddress,
				orderItems: (od.items || []).map(it => ({
					productId: it.product_id || '',
					name: it.product_name || it.name || '',
					sku: it.sku || '',
					quantity: Number(it.quantity || 1),
					unit_price: parseFloat(it.unit_price || 0)
				})),
				deposit: od.deposit || prev.deposit,
				specialInstructions: od.notes || od.special_instructions || prev.specialInstructions,
				assigned_to: od.assigned_to || prev.assigned_to,
				total_amount: od.total_amount || 0,
				opportunity_id: od.opportunity_id || prev.opportunity_id,
				opportunity_name: od.opportunity_name || prev.opportunity_name || '',
			}));
		}
	}, [isEditing, orderData]);

	const handleFormChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
	};

	const handleFileUpload = (e) => {
		const files = Array.from(e.target.files);
		const newAttachments = files.map(file => ({
			file,
			description: '',
			existing: false
		}));
		setFormData(prev => ({
			...prev,
			attachments: [...prev.attachments, ...newAttachments]
		}));
	};

	const removeAttachment = (index) => {
		setFormData(prev => ({
			...prev,
			attachments: prev.attachments.filter((_, i) => i !== index)
		}));
	};

	const handleAttachmentDescriptionChange = (index, description) => {
		const updated = [...formData.attachments];
		updated[index].description = description;
		setFormData(prev => ({ ...prev, attachments: updated }));
	};


	const addItem = () => {
		setFormData(prev => ({
			...prev,
			orderItems: [...prev.orderItems, { productId: '', name: '', quantity: 1, unit_price: 0, sku: '' }]
		}));
	};

	const updateItem = (index, field, value) => {
		const newItems = [...formData.orderItems];
		if (field === 'productId') {
			const product = products.find(p => (p.id || p.product_id) === value);
			newItems[index] = {
				...newItems[index],
				productId: value,
				name: product ? product.name : newItems[index].name,
				sku: product ? product.sku : newItems[index].sku,
				unit_price: product ? (product.price || 0) : newItems[index].unit_price
			};
		} else {
			newItems[index][field] = value;
		}
		setFormData(prev => ({ ...prev, orderItems: newItems }));
	};

	const removeItem = (index) => {
		setFormData(prev => ({
			...prev,
			orderItems: prev.orderItems.filter((_, i) => i !== index)
		}));
	};

	// Financials handled by getCalculationBreakdown


	const breakdown = getCalculationBreakdown();
	const handleSubmit = (status = 'Confirmed') => {
		if (!formData.customer_id) return alert('Select a customer registry point.');

		const breakdown = getCalculationBreakdown();
		const salesOrder = {
			customer_id: selectedEntity?.type === 'Customer' ? selectedEntity.id : null,
			lead_id: selectedEntity?.type === 'Lead' ? selectedEntity.id : null,
			quote_id: formData.quote_id,
			opportunity_id: formData.opportunity_id,
			order_date: formData.orderDate,
			delivery_date: formData.deliveryDate,
			billing_address: formData.billing_address,
			billing_address: formData.billing_address,
			notes: formData.specialInstructions,
			total_amount: breakdown.total,
			status: status,
			orderItems: formData.orderItems
		};

		// Check if we have files to determine if we should use FormData
		const hasFiles = formData.attachments.some(att => att.file instanceof File);

		let finalPayload;
		if (hasFiles) {
			const fd = new FormData();
			// Append basic fields
			Object.entries(salesOrder).forEach(([k, v]) => {
				if (k === 'attachments' || k === 'orderItems') return;
				if (v === null || v === undefined) return;
				fd.append(k, v);
			});
			fd.append('orderItems', JSON.stringify(formData.orderItems));

			// Handle attachments
			const existingAttachments = [];
			formData.attachments.forEach(att => {
				if (att.file instanceof File) {
					fd.append('attachments', att.file);
					fd.append('attachment_descriptions[]', att.description || att.file.name);
				} else {
					existingAttachments.push(att);
				}
			});
			if (existingAttachments.length > 0) {
				fd.append('existing_attachments', JSON.stringify(existingAttachments));
			}
			finalPayload = fd;
		} else {
			finalPayload = salesOrder;
		}

		const mutation = isEditing ? updateOrderMutation : createOrderMutation;
		const callData = isEditing ? { orderId, data: finalPayload } : finalPayload;

		mutation.mutate(callData, {
			onSuccess: () => {
				alert(isEditing ? 'Fulfillment record updated.' : 'Sales Order synchronized successfully.');
				navigate('/crm/orders');
			},
			onError: (err) => alert(`Registry synchronization error: ${err.message}`)
		});
	};

	if (isEntitiesLoading || (isEditing && isOrderLoading)) {
		return (
			<div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-900">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
			{/* Decorative Assets */}
			<div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
			<div className="absolute -top-[10%] -right-[5%] w-[40%] h-[40%] rounded-full bg-blue-100 dark:bg-blue-900/10 blur-[120px] pointer-events-none z-0"></div>
			<div className="absolute top-[20%] -left-[5%] w-[30%] h-[30%] rounded-full bg-indigo-100 dark:bg-indigo-900/10 blur-[120px] pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

			<main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-5xl">
				<header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
					<div className="flex items-center gap-5">
						<motion.button
							whileHover={{ scale: 1.1, x: -5 }}
							whileTap={{ scale: 0.9 }}
							onClick={() => navigate('/crm/orders')}
							className="p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-white/50 dark:border-slate-700 shadow-lg text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors"
						>
							<ArrowLeft size={22} />
						</motion.button>
						<div>
							<div className="flex items-center gap-3 mb-1">
								<h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
									{isEditing ? 'Refine Record' : 'Initial Enrolment'}
								</h1>
								<Sparkles className="text-yellow-400 animate-pulse" size={24} />
							</div>
							<p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-mono">
								{isEditing ? `ORDER-SF-${orderId}` : 'New Sales Fulfillment Node'}
							</p>
						</div>
					</div>

					<div className="flex items-center gap-4">
						<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Valuation Total</span>
						<span className="text-2xl font-black text-blue-600 dark:text-blue-400 italic tracking-tighter tabular-nums">
							{breakdown.total.toLocaleString('en-ET', { style: 'currency', currency: 'ETB' })}
						</span>
					</div>
					<motion.button
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						onClick={() => handleSubmit()}
						className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-blue-200 dark:shadow-none font-black uppercase text-xs tracking-widest"
					>
						<CheckCircle size={18} /> {isEditing ? 'Confirm Changes' : 'Confirm Order'}
					</motion.button>
				</header>

				{/* Floating Calculation Preview */}
				{formData.orderItems.length > 0 && (
					<motion.div
						initial={{ x: 100, opacity: 0 }}
						animate={{ x: 0, opacity: 1 }}
						className="fixed bottom-24 right-8 z-[100] hidden lg:block"
					>
						<div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/50 dark:border-slate-700 rounded-[2rem] p-6 shadow-2xl w-64">
							<div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-800 pb-3">
								<DollarSign size={16} className="text-blue-500" />
								<h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live Valuation</h4>
							</div>
							<div className="space-y-3">
								<div className="flex justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
									<span className="text-[10px] font-black text-blue-600 uppercase tracking-widest italic">Net Total</span>
									<span className="text-sm font-black text-blue-600 italic tracking-tighter tabular-nums">{breakdown.total.toLocaleString()}</span>
								</div>
							</div>
						</div>
					</motion.div>
				)}

				<form onSubmit={(e) => e.preventDefault()} className="space-y-8">
					{/* Identity & Protocol Card */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50 overflow-hidden"
					>
						<div className="flex items-center gap-3 mb-8">
							<div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg">
								<Target size={20} />
							</div>
							<h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Entity Identity Segment</h3>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
							<SelectField
								label="Primary Ordering Entity"
								name="customer_id"
								value={formData.customer_id}
								onChange={handleFormChange}
								options={entities.map(e => ({ value: e.id, label: `[${e.type}] ${e.name}` }))}
								disabled={isEditing}
								required
								icon={User}
								placeholder="Select Lead or Customer..."
							/>
							<SelectField
								label="Associated Quote"
								name="quote_id"
								value={formData.quote_id}
								onChange={handleFormChange}
								options={quoteOptions}
								disabled={isEditing || !formData.customer_id}
								required={false}
								icon={Quote}
								placeholder="Select Technical Proposal..."
							/>

							<AnimatePresence>
								{formData.opportunity_name && (
									<motion.div
										initial={{ opacity: 0, height: 0 }}
										animate={{ opacity: 1, height: 'auto' }}
										exit={{ opacity: 0, height: 0 }}
										className="md:col-span-2 p-5 rounded-[2rem] bg-emerald-500/5 dark:bg-emerald-400/5 border border-emerald-500/20 dark:border-emerald-400/10 flex items-center gap-4 overflow-hidden"
									>
										<div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-200 dark:shadow-none">
											<ShieldCheck size={18} />
										</div>
										<div className="flex-1 min-w-0">
											<div className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest leading-none mb-1 italic">Lifecycle Continuity Validated</div>
											<p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 italic truncate">
												Linked to Opportunity: <span className="text-emerald-600 dark:text-emerald-400 uppercase font-black not-italic ml-1">{formData.opportunity_name}</span>
											</p>
										</div>
									</motion.div>
								)}
							</AnimatePresence>
							<InputField
								name="deliveryDate"
								value={formData.deliveryDate}
								onChange={handleFormChange}
								type="date"
								required
								icon={Truck}
							/>
							<div className="md:col-span-2">
								<TextAreaField
									label="Primary Destination / Billing Address"
									name="billing_address"
									value={formData.billing_address}
									onChange={handleFormChange}
									placeholder="Corporate Registry Address..."
									rows={3}
									icon={MapPin}
									required
								/>
							</div>
						</div>
					</motion.div>

					{/* Inventory Architecture Card */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.1 }}
						className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50 overflow-hidden"
					>
						<div className="flex justify-between items-center mb-10">
							<div className="flex items-center gap-3">
								<div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-lg">
									<Box size={20} />
								</div>
								<h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Inventory Configuration</h3>
							</div>
							{/* Locked: cannot add items on orders as per user requirement */}
						</div>

						<div className="overflow-x-auto -mx-2 px-2 pb-4">
							<div className="min-w-[800px]">
								{/* Grid Header */}
								<div className="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-100/50 dark:bg-slate-900/50 rounded-2xl mb-4">
									<div className="col-span-1 text-[9px] font-black uppercase tracking-widest text-slate-400">#</div>
									<div className="col-span-5 text-[9px] font-black uppercase tracking-widest text-slate-400 pl-4">Product / SKU</div>
									<div className="col-span-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Quantity</div>
									<div className="col-span-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Unit Price</div>
									<div className="col-span-2 text-[9px] font-black uppercase tracking-widest text-slate-400 text-right">Subtotal</div>
								</div>

								<div className="space-y-3">
									{formData.orderItems.map((item, i) => (
										<motion.div
											key={i}
											initial={{ opacity: 0, y: 10 }}
											animate={{ opacity: 1, y: 0 }}
											className="grid grid-cols-12 gap-4 px-6 py-5 bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-700/50 rounded-2xl items-center group transition-all hover:border-blue-500/30"
										>
											<div className="col-span-1 text-xs font-black text-slate-400 flex items-center gap-2">
												{i + 1}
											</div>
											<div className="col-span-5 relative">
												<select
													disabled
													value={item.productId}
													onChange={(e) => updateItem(i, 'productId', e.target.value)}
													className="w-full bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-800 dark:text-slate-100 italic appearance-none cursor-not-allowed"
												>
													<option value="" disabled className="dark:bg-slate-900 italic">Select Product SKU...</option>
													{products.map(p => (
														<option key={p.id || p.product_id} value={p.id || p.product_id} className="dark:bg-slate-900">
															{p.name} — {p.sku}
														</option>
													))}
												</select>
												{item.sku && (
													<div className="absolute -bottom-4 left-0 flex items-center gap-2">
														<div className={`w-1.5 h-1.5 rounded-full ${getStockForProduct(item.sku) >= item.quantity ? 'bg-emerald-500' : 'bg-rose-500'}`} />
														<span className="text-[8px] font-black uppercase tracking-widest text-slate-400/80">
															Stock: {getStockForProduct(item.sku)}
														</span>
													</div>
												)}
											</div>
											<div className="col-span-2">
												<input
													readOnly
													type="number"
													value={item.quantity}
													onChange={(e) => updateItem(i, 'quantity', e.target.value)}
													min="1"
													className="w-full bg-slate-500/5 dark:bg-slate-400/5 border-none rounded-lg px-3 py-2 text-xs font-black text-slate-700 dark:text-slate-300 focus:ring-0 cursor-not-allowed transition-all"
												/>
											</div>
											<div className="col-span-2">
												<div className="relative">
													<span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] italic">$</span>
													<input
														readOnly
														type="number"
														value={item.unit_price}
														onChange={(e) => updateItem(i, 'unit_price', e.target.value)}
														step="0.01"
														className="w-full bg-slate-500/5 dark:bg-slate-400/5 border-none rounded-lg pl-6 pr-3 py-2 text-xs font-black text-slate-700 dark:text-slate-300 focus:ring-0 cursor-not-allowed transition-all"
													/>
												</div>
											</div>
											<div className="col-span-2 text-right">
												<span className="text-xs font-black text-blue-600 dark:text-blue-400 tabular-nums italic tracking-tighter">
													{((item.quantity || 0) * (item.unit_price || 0)).toLocaleString()}
												</span>
											</div>
										</motion.div>
									))}
								</div>
							</div>
						</div>
					</motion.div>

					{/* Strategic Intelligence Card */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2 }}
						className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50 overflow-hidden"
					>
						<div className="flex items-center gap-3 mb-8">
							<div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
								<Paperclip size={20} />
							</div>
							<h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Resource Repository</h3>
						</div>

						<div className="space-y-6">
							<div className="relative group">
								<input
									type="file"
									multiple
									onChange={handleFileUpload}
									className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
								/>
								<div className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-[2rem] bg-white/40 group-hover:bg-white/60 dark:border-slate-700 dark:bg-slate-900/20 dark:group-hover:bg-slate-800/40 transition-all duration-300">
									<Plus className="text-blue-500 mb-2" size={24} />
									<p className="text-xs font-black uppercase tracking-widest text-slate-500">Append Digital Assets</p>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<AnimatePresence>
									{formData.attachments.map((file, idx) => (
										<motion.div
											key={idx}
											initial={{ opacity: 0, scale: 0.95 }}
											animate={{ opacity: 1, scale: 1 }}
											exit={{ opacity: 0, scale: 0.95 }}
											className="p-5 rounded-3xl bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-700 flex flex-col gap-3 group/item relative"
										>
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-3">
													<FileText size={18} className="text-blue-500" />
													<span className="text-[11px] font-black uppercase tracking-tight text-slate-700 dark:text-slate-300 truncate max-w-[150px]">
														{file.file?.name || file.file_url?.split('/').pop()}
													</span>
													{file.existing && (
														<span className="text-[9px] font-black bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full uppercase tracking-tighter italic">
															Inherited
														</span>
													)}
												</div>
												<button
													type="button"
													onClick={() => removeAttachment(idx)}
													className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors"
												>
													<Trash2 size={14} />
												</button>
											</div>
											<input
												type="text"
												placeholder="Asset designation..."
												value={file.description || ''}
												onChange={(e) => handleAttachmentDescriptionChange(idx, e.target.value)}
												className="w-full px-4 py-2 rounded-xl bg-white/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-bold italic placeholder-slate-400 focus:outline-none"
											/>
										</motion.div>
									))}
								</AnimatePresence>
							</div>
						</div>
					</motion.div>

					{/* Operations Card */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.3 }}
						className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50 overflow-hidden"
					>
						<div className="flex items-center gap-3 mb-8">
							<div className="p-3 bg-orange-500 text-white rounded-2xl shadow-lg">
								<ClipboardList size={20} />
							</div>
							<h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Operational Directives</h3>
						</div>

						<TextAreaField
							label="Internal Coordination Notes"
							name="specialInstructions"
							value={formData.specialInstructions}
							onChange={handleFormChange}
							placeholder="Specific fulfillment requirements, shift patterns, or logistics caveats..."
							rows={4}
							icon={ClipboardList}
						/>

						<div className="mt-8 p-6 rounded-3xl bg-indigo-500/5 dark:bg-indigo-400/5 border border-indigo-100/50 dark:border-indigo-900/30 flex items-start gap-5">
							<div className="p-3 bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 rounded-2xl shadow-sm">
								<ShieldCheck size={20} />
							</div>
							<div>
								<h5 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-1 italic">Policy Compliance Layer</h5>
								<p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed italic">
									By confirming this record, you are initiating the strategic logistics sequence. Ensure all valuations and entity identifiers are synchronized with current contract registry values. Post-confirmation shifts require authorized override.
								</p>
							</div>
						</div>
					</motion.div>
				</form>
			</main>
		</div >
	);
};