import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import QuoteDetailsSection from './QuoteDetailsSection';
import ProductListSection from './ProductListSection';
import TermsAndAttachmentsSection from './TermsAndAttachmentsSection';
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import PageWrapper from "../../../components/ui/PageWrapper";
import { FileText, Plus, ChevronLeft, Sparkles, ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useCreateQuote, useUpdateQuote, useQuote, useQuoteInfo, useVerifyQuoteMargin } from '../hooks/useQuotes';
import { useValidateCoupon } from '../../../hooks/useMarketing';



const CreateQuote = () => {
	const { id } = useParams();
	const [isEditMode, setIsEditMode] = useState(false);
	const { data: quoteData, isLoading: isQuoteLoading } = useQuote(id);

	const createQuoteMutation = useCreateQuote();
	const updateQuoteMutation = useUpdateQuote(id);
	const navigate = useNavigate();
	const location = useLocation();

	const { data: quoteInfo = {}, isLoading: isInfoLoading } = useQuoteInfo();



	// Create options for Products
	const productsOptions = useMemo(() => {
		return quoteInfo.products || [];
	}, [quoteInfo.products]);



	const [form, setForm] = useState({
		customer_name: '', // Display name
		customer_id: '',
		lead_id: '',
		opportunity_id: '',
		quote_id: '',
		service: '',
		products: [{ product_id: '', name: '', quantity: 1, price: 0, sku: '' }],
		discount: '',
		tax: '15%',
		paymentTerms: '',
		deliveryTerms: '',
		billingAddress: '',
		shippingAddress: '',
		latitude: '',
		longitude: '',
		estimatedLaborCost: '',
		estimatedOverhead: '',
		estimatedProfitMargin: '',
		estimatedMaterialCost: '',
		expirationDate: '',
		version: 1,
		status: 'Draft',
		warranty_information: '',
		legal_terms: '',
		coupon_code: '',
		coupon_discount_amount: 0,
		estimatedLaborHours: '',
		estimatedOverheadUnits: '',
		raw_materials_snapshot: []
	});

	// Create options for Tax Rates
	const taxOptions = useMemo(() => {
		if (quoteInfo?.taxSettings?.settings?.rates) {
			return quoteInfo.taxSettings.settings.rates.map(rate => ({
				value: rate.rate,
				label: `${rate.name} (${rate.rate}%)`
			}));
		}
		// Fallback if no settings or old structure
		return [
			{ value: 15, label: "standard (15%)" },
			{ value: 0, label: "Tax Exempt (0%)" }
		];
	}, [quoteInfo.taxSettings]);

	// Initialize tax from settings if creating new
	useEffect(() => {
		if (!isEditMode && taxOptions.length > 0 && !form.tax) {
			setForm(prev => ({ ...prev, tax: taxOptions[0].value }));
		}
	}, [taxOptions, isEditMode, form.tax]);

	const validateCouponMutation = useValidateCoupon();
	const [couponError, setCouponError] = useState('');
	const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
	const verifyMarginMutation = useVerifyQuoteMargin();
	const [marginHealth, setMarginHealth] = useState(null);
	const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

	const [servicesOptions, setServicesOptions] = useState([]);

	// drive prefill from navigation or opportunity selection
	useEffect(() => {
		if (!isEditMode && location && location.state) {
			const { customer, service, leadId, opportunityId, customerId } = location.state;
			setForm((prev) => ({
				...prev,
				customer_name: customer || prev.customer_name,
				lead_id: leadId || prev.lead_id,
				customer_id: customerId || prev.customer_id,
				opportunity_id: opportunityId || prev.opportunity_id,
				service: service || prev.service,
				products: location.state.items && location.state.items.length > 0 ? location.state.items : prev.products
			}));
		}
	}, [isEditMode, location]);

	// Auto-fill from selected opportunity in real-time
	useEffect(() => {
		if (form.opportunity_id && quoteInfo.opportunities) {
			const selectedOp = quoteInfo.opportunities.find(o => o.value === form.opportunity_id);
			if (selectedOp) {
				setForm(prev => ({
					...prev,
					customer_name: selectedOp.customer_name || prev.customer_name,
					customer_id: selectedOp.customer_id || prev.customer_id,
					lead_id: selectedOp.lead_id || prev.lead_id,
					service: selectedOp.service_requested || prev.service,
					products: selectedOp.items && selectedOp.items.length > 0 ? selectedOp.items : prev.products
				}));

				// Ensure service is in options for display
				if (selectedOp.service_requested) {
					setServicesOptions([selectedOp.service_requested]);
				}
			}
		}
	}, [form.opportunity_id, quoteInfo.opportunities]);


	// edit mode population
	useEffect(() => {
		if (id && quoteData && quoteData.data && quoteInfo && quoteInfo.rules) {
			const q = quoteData.data;
			setIsEditMode(true);
			// Helper to match stored cost back to a rule JSON
			const matchRule = (storedVal, type) => {
				if (!storedVal) return '';
				const rules = (quoteInfo.rules || []).filter(r => r.type?.toLowerCase() === type);
				// Check if the stored value matches any existing rule exactly
				const match = rules.find(r => r.rate.toString() === storedVal.toString());
				if (match) {
					return JSON.stringify({ rate: match.rate, unit: match.unit, id: match.rule_id });
				}
				return storedVal.toString(); // Fallback to raw numeric if no rule match
			};

			setForm({
				customer_name: q.customer_name || q.customer || '',
				customer_id: q.customer_id || '',
				lead_id: q.lead_id || '',
				opportunity_id: q.opportunity_id || '',
				quote_id: q.quote_id || '',
				service: q.service_inquired || '',
				products: q.items?.map(i => ({
					product_id: i.product_id,
					name: i.product_name,
					sku: i.sku,
					quantity: i.quantity,
					price: i.unit_price
				})) || [{ product_id: '', name: '', quantity: 1, price: 0, sku: '' }],
				discount: q.discount_percent?.toString() || '',
				tax: q.tax_rate != null ? Number(q.tax_rate) : 15,
				paymentTerms: q.payment_terms || '',
				deliveryTerms: q.delivery_terms || '',
				billingAddress: q.billing_address || '',
				shippingAddress: q.shipping_address || '',
				latitude: q.latitude || '',
				longitude: q.longitude || '',
				estimatedLaborCost: matchRule(q.estimated_labor_cost, 'labor'),
				estimatedLaborHours: q.estimated_labor_hours?.toString() || '',
				estimatedOverhead: matchRule(q.estimated_overhead, 'overhead'),
				estimatedOverheadUnits: q.estimated_overhead_units?.toString() || '',
				estimatedMaterialCost: q.estimated_material_cost?.toString() || '',
				estimatedProfitMargin: q.estimated_profit_margin || '',
				expirationDate: q.expiration_date ? new Date(q.expiration_date).toISOString().split('T')[0] : '',
				version: (q.version || 1) + 1,
				status: q.status || 'Draft',
				warranty_information: q.warranty_information || '',
				legal_terms: q.legal_terms || '',
				coupon_code: q.coupon_code || '',
				coupon_discount_amount: q.coupon_discount_amount || 0,
				raw_materials_snapshot: q.raw_materials_snapshot || []
			});

			if (q.service_inquired) {
				setServicesOptions([q.service_inquired]);
			}
		}
	}, [id, quoteData, quoteInfo]);



	// The Profit Strategist (AI Quote Engine)
	const ProfitStrategist = () => {
		if (!marginHealth) return (
			<div className="mb-8 relative overflow-hidden rounded-[2.5rem] border border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-900/5 p-8 transition-all duration-500 group">
				<div className="flex items-center gap-6">
					<div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
						<Sparkles className="w-8 h-8 text-white" />
					</div>
					<div>
						<h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 italic tracking-tighter uppercase">Strategic Revenue Engine</h3>
						<p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Ready to audit deal yield and identify long-term enterprise growth paths.</p>
					</div>
					<button
						type="button"
						onClick={handleSubmit}
						disabled={verifyMarginMutation.isPending}
						className="ml-auto px-6 py-3 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-2xl text-sm font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all shadow-sm flex items-center gap-2"
					>
						{verifyMarginMutation.isPending ? <LoadingSpinner size="xs" /> : <Sparkles size={16} />}
						Consult Strategist
					</button>
				</div>
			</div>
		);

		const { status, risk_level, ai_insight, recommendation, margin_percent, strategy_type } = marginHealth;

		const getStyles = () => {
			switch (status) {
				case 'Critical': return {
					bg: 'bg-rose-500/5 dark:bg-rose-900/10',
					border: 'border-rose-200 dark:border-rose-900',
					text: 'text-rose-600 dark:text-rose-400',
					iconBox: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
					icon: 'ShieldAlert'
				};
				case 'Warning': return {
					bg: 'bg-amber-500/5 dark:bg-amber-900/10',
					border: 'border-amber-200 dark:border-amber-900',
					text: 'text-amber-600 dark:text-amber-400',
					iconBox: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
					icon: 'AlertTriangle'
				};
				default: return {
					bg: 'bg-indigo-500/5 dark:bg-indigo-900/10',
					border: 'border-indigo-200 dark:border-indigo-900',
					text: 'text-indigo-600 dark:text-indigo-400',
					iconBox: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
					icon: 'Sparkles'
				};
			}
		};

		const style = getStyles();

		return (
			<div className={`mb-8 relative overflow-hidden rounded-[2.5rem] border ${style.border} ${style.bg} transition-all duration-300 shadow-xl`}>
				{/* Background Overlay for Glass Effect */}
				<div className="absolute inset-0 backdrop-blur-[2px]" />

				{/* Animated Pulse for Non-Healthy Status */}
				{status !== 'Healthy' && (
					<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
				)}

				<div className="relative p-6 sm:p-10">
					<div className="flex flex-col sm:flex-row gap-8">
						{/* Left Column: Status & Score */}
						<div className="flex-shrink-0 flex sm:flex-col items-center sm:items-start gap-4 sm:w-48">
							<div className={`p-4 rounded-3xl ${style.iconBox} shadow-lg shadow-black/5`}>
								{status === 'Healthy' ? <ShieldCheck size={32} /> : status === 'Warning' ? <AlertTriangle size={32} /> : <ShieldAlert size={32} />}
							</div>
							<div>
								<h3 className={`font-black text-[10px] uppercase tracking-[0.2em] ${style.text} mb-1 opacity-70`}>
									Strategic Revenue Engine
								</h3>
								<div className={`text-5xl font-black ${style.text} tracking-tighter`}>
									{margin_percent?.toFixed(1)}%
								</div>
								<div className="flex items-center gap-2 mt-3">
									<div className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${style.iconBox} border border-current shadow-sm`}>
										{strategy_type || 'Analysis In Progress'}
									</div>
								</div>
							</div>
						</div>

						{/* Right Column: Insights & Recommendations */}
						<div className="flex-1 space-y-6">
							<div className="bg-white/80 dark:bg-slate-900/60 p-6 rounded-[2rem] border border-white/40 dark:border-white/5 backdrop-blur-xl shadow-inner">
								<div className="flex items-center gap-2 mb-3">
									<Sparkles size={14} className="text-blue-500" />
									<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
										Advisor Insight
									</h4>
								</div>
								<p className="text-base font-bold text-slate-800 dark:text-slate-200 leading-relaxed italic">
									"{ai_insight || 'Evaluating deal yield and historical patterns...'}"
								</p>
							</div>

							{recommendation && (
								<div className="relative group">
									<div className="absolute inset-0 bg-white/40 dark:bg-black/10 blur-md rounded-2xl" />
									<div className="relative flex items-start gap-4 p-5 rounded-2xl bg-white/50 dark:bg-slate-900/40 border border-white/20">
										<div className={`mt-1.5 w-2 h-2 rounded-full ${style.text} animate-pulse shadow-[0_0_8px_rgba(0,0,0,0.2)]`} style={{ backgroundColor: 'currentColor' }} />
										<div>
											<span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-1">Target Yield Directive</span>
											<span className="text-sm font-bold text-slate-700 dark:text-slate-300">
												{recommendation}
											</span>
										</div>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		);
	};

	const handleChange = (e) => {
		const { name, value } = e.target;
		setForm(prev => {
			let cleanValue = value;
			// Strict number fields: remove '%' or other chars if user types them
			if (['estimatedProfitMargin', 'discount', 'estimatedMaterialCost', 'estimatedLaborHours', 'estimatedOverheadUnits'].includes(name)) {
				// Allow digits, decimal point, and negative sign
				cleanValue = value.replace(/[^0-9.-]/g, '');
			}
			const next = { ...prev, [name]: cleanValue };
			return next;
		});
	};

	const handleProductItemChange = (index, field, value) => {
		setForm(prev => {
			const updatedProducts = [...prev.products];
			if (field === 'quantity' || field === 'price') {
				updatedProducts[index][field] = parseFloat(value) || 0;
			} else {
				updatedProducts[index][field] = value;
			}
			return { ...prev, products: updatedProducts };
		});
	};

	const addProductField = () => {
		setForm(prev => ({
			...prev,
			products: [...prev.products, { product_id: '', name: '', quantity: 1, price: 0, sku: '' }]
		}));
	};

	const removeProductField = (index) => {
		setForm(prev => ({
			...prev,
			products: prev.products.filter((_, i) => i !== index)
		}));
	};

	const getCalculationBreakdown = () => {
		const productsSubtotal = form.products.reduce((acc, p) => acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0), 0);
		const materialsTotal = (form.raw_materials_snapshot || []).reduce((sum, m) => sum + ((parseFloat(m.cost) || 0) * (parseFloat(m.quantity) || 0)), 0);

		const parsePoolValue = (val, subtotal) => {
			if (!val) return 0;
			try {
				const obj = JSON.parse(val);
				if (obj.unit && obj.unit.includes('Percentage')) {
					return subtotal * (parseFloat(obj.rate) / 100);
				}
				return parseFloat(obj.rate) || 0;
			} catch (e) {
				return parseFloat(val) || 0; // Fallback for raw numeric overrides
			}
		};

		const laborTotal = parsePoolValue(form.estimatedLaborCost, productsSubtotal);
		const overheadTotal = parsePoolValue(form.estimatedOverhead, productsSubtotal);

		// True Cost Base
		const totalBaseCost = productsSubtotal + materialsTotal + laborTotal + overheadTotal;

		// Profit Margin Application
		const marginPercent = parseFloat(form.estimatedProfitMargin || 0);
		// Formula for Profit Margin (NOT Markup): Price = Cost / (1 - Margin%)
		// Clamp margin to 99% max to avoid division by zero
		const divisor = 1 - (Math.min(marginPercent, 99) / 100);
		const baseSalesPrice = totalBaseCost / divisor;
		const marginAmount = baseSalesPrice - totalBaseCost;

		// Discounts (Applied to Sales Price)
		const discountPercent = parseFloat(form.discount || 0);
		const strategicDiscountAmount = baseSalesPrice * (discountPercent / 100);
		const couponDiscountAmount = form.coupon_discount_amount || 0;

		// Net Sales Price
		const netSalesPrice = Math.max(0, baseSalesPrice - strategicDiscountAmount - couponDiscountAmount);

		// Taxation
		const taxRate = parseFloat(form.tax || 0);
		const taxAmount = netSalesPrice * (taxRate / 100);

		const finalTotal = netSalesPrice + taxAmount;

		return {
			productsSubtotal,
			materialsTotal,
			laborTotal,
			overheadTotal,
			totalBaseCost,
			marginAmount,
			baseSalesPrice,
			strategicDiscountAmount,
			couponDiscountAmount,
			netSalesPrice,
			taxAmount,
			finalTotal,
			marginPercent
		};
	};

	const calculateSubtotal = () => {
		return form.products.reduce((acc, p) => acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0), 0);
	};

	const calculateFinalPrice = () => {
		return getCalculationBreakdown().finalTotal;
	};

	const handleValidateCoupon = async () => {
		if (!form.coupon_code) return;
		setIsValidatingCoupon(true);
		setCouponError('');

		validateCouponMutation.mutate({
			code: form.coupon_code,
			amount: calculateSubtotal()
		}, {
			onSuccess: (coupon) => {
				const subtotal = calculateSubtotal();
				let discount = 0;
				if (coupon.discount_type === 'Percentage') {
					discount = subtotal * (coupon.discount_value / 100);
				} else {
					discount = coupon.discount_value;
				}
				setForm(prev => ({ ...prev, coupon_discount_amount: discount }));
				setIsValidatingCoupon(false);
			},
			onError: (err) => {
				setCouponError(err.message || 'Invalid coupon');
				setForm(prev => ({ ...prev, coupon_discount_amount: 0 }));
				setIsValidatingCoupon(false);
			}
		});
	};

	const handleRemoveCoupon = () => {
		setForm(prev => ({
			...prev,
			coupon_code: '',
			coupon_discount_amount: 0
		}));
		setCouponError('');
	};

	const handleConfirmSubmit = async () => {
		if ((!form.opportunity_id && !form.lead_id && !form.customer_id) || form.products.some(p => !p.name)) {
			alert('Please select a price inquiry , Lead, or Customer, and ensure all products have names.');
			return;
		}

		// Strict Validation
		const marginValue = parseFloat(form.estimatedProfitMargin);
		if (isNaN(marginValue) || marginValue < 0) {
			alert('Target Profit Margin must be a valid non-negative number.');
			return;
		}

		const parsePercent = (val) => {
			if (typeof val === 'string') {
				return parseFloat(val.replace('%', '')) || 0;
			}
			return Number(val) || 0;
		};

		const breakdown = getCalculationBreakdown();

		// Ensure strictly no file uploads are handled here
		const mergedProducts = form.products.map(product => ({
			product_id: product.product_id,
			product_name: product.name,
			sku: product.sku,
			quantity: product.quantity,
			unit_price: product.price ?? 0,
		}));

		const payload = {
			company_id: form.company_id,
			lead_id: form.lead_id,
			customer_id: form.customer_id,
			opportunity_id: form.opportunity_id,
			quote_id: form.quote_id,
			service_inquired: form.service,
			discount_percent: parsePercent(form.discount),
			tax_rate: parsePercent(form.tax),
			expiration_date: form.expirationDate,
			internal_margin_percent: marginValue, // Use as internal margin too
			version: form.version,
			status: form.status,
			items: mergedProducts,
			payment_terms: form.paymentTerms,
			delivery_terms: form.deliveryTerms,
			coupon_code: form.coupon_code,
			coupon_discount_amount: form.coupon_discount_amount,
			billing_address: form.billingAddress,
			shipping_address: form.shippingAddress,
			latitude: form.latitude,
			longitude: form.longitude,
			estimated_labor_cost: breakdown.laborTotal,
			estimated_overhead: breakdown.overheadTotal,
			estimated_material_cost: breakdown.materialsTotal,
			raw_materials_snapshot: form.raw_materials_snapshot || [],
			estimated_profit_margin: marginValue,
			warranty_information: form.warranty_information,
			legal_terms: form.legal_terms,
			total_amount: breakdown.finalTotal
		};

		try {
			if (isEditMode) {
				await updateQuoteMutation.mutateAsync(payload);
			} else {
				await createQuoteMutation.mutateAsync(payload);
			}

			alert(isEditMode ? 'Quote updated successfully!' : 'Quote created successfully!');
			navigate('/crm/quotes');
		} catch (err) {
			alert(`Error: ${err.message}`);
		}
	};

	const paymentTermsOptions = quoteInfo.paymentTerms || [];
	const deliveryTermsOptions = quoteInfo.deliveryTerms || [];
	const quoteStatuses = ["Draft", "Sent", "Accepted", "Rejected", "Revised"];

	if (isInfoLoading || isQuoteLoading) return (
		<div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
			<LoadingSpinner size="lg" />
		</div>
	);

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!form.estimatedProfitMargin || parseFloat(form.estimatedProfitMargin) <= 0) {
			alert('Target Profit Margin is required and must be greater than 0 for AI Verification.');
			return;
		}

		const breakdown = getCalculationBreakdown();

		const payload = {
			lead_id: form.lead_id,
			customer_id: form.customer_id,
			service_inquired: form.service,
			items: form.products.map(p => ({
				product_id: p.product_id,
				name: p.name,
				unit_price: parseFloat(p.price) || 0,
				quantity: p.quantity
			})),
			discount_percent: parseFloat(form.discount || 0),
			coupon_discount_amount: form.coupon_discount_amount || 0,
			estimated_labor_cost: breakdown.laborTotal,
			estimated_overhead: breakdown.overheadTotal,
			estimated_material_cost: breakdown.materialsTotal,
			estimated_profit_margin: breakdown.marginPercent
		};

		// Trigger Audit
		verifyMarginMutation.mutate(payload, {
			onSuccess: (data) => {
				setMarginHealth(data);
				setIsAuditModalOpen(true);
			},
			onError: (err) => {
				alert('AI Verification Failed: ' + err.message);
			}
		});
	};

	// Modal Component for Final Audit
	const AuditModal = () => {
		if (!isAuditModalOpen || !marginHealth) return null;

		return (
			<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
				<div className="bg-white dark:bg-zinc-900 rounded-[2rem] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-zinc-200 dark:border-zinc-800">
					<div className="p-6 sm:p-8">
						<div className="flex items-center justify-between mb-6">
							<h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 italic">Audit & Verify</h2>
							<button onClick={() => setIsAuditModalOpen(false)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
								<ChevronLeft className="w-6 h-6 rotate-180" />
							</button>
						</div>

						{/* Inline Re-use of AI Analyst logic */}
						<ProfitStrategist />

						<div className="grid grid-cols-3 gap-4 mb-6">
							<div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50">
								<span className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">Total Sales</span>
								<span className="block text-xl font-black text-zinc-900 dark:text-zinc-100">
									{marginHealth.quote_total?.toLocaleString()} ETB
								</span>
							</div>
							<div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50">
								<span className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">True Cost</span>
								<span className="block text-xl font-black text-zinc-900 dark:text-zinc-100 italic">
									{marginHealth.calculated_cost?.toLocaleString()} ETB
								</span>
							</div>
							<div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50">
								<span className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">Margin Profit</span>
								<span className={`block text-xl font-black ${marginHealth.margin_amount >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
									{marginHealth.margin_amount?.toLocaleString()} ETB
								</span>
							</div>
						</div>

						{/* New Breakdown Section for Transparency */}
						<div className="bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl p-6 mb-8 border border-zinc-100 dark:border-zinc-800">
							<h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Cost Distribution Audit</h4>
							<div className="space-y-3">
								<div className="flex justify-between items-center text-sm">
									<span className="text-zinc-500">Materials (Catalog + Manual)</span>
									<span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">
										{marginHealth.breakdown?.materials?.toLocaleString()} ETB
									</span>
								</div>
								<div className="flex justify-between items-center text-sm">
									<span className="text-zinc-500">Labor Resources</span>
									<span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">
										{marginHealth.breakdown?.labor?.toLocaleString()} ETB
									</span>
								</div>
								<div className="flex justify-between items-center text-sm">
									<span className="text-zinc-500">Operational Overhead</span>
									<span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">
										{marginHealth.breakdown?.overhead?.toLocaleString()} ETB
									</span>
								</div>
								{marginHealth.breakdown?.waste > 0 && (
									<div className="flex justify-between items-center text-sm pt-2 border-t border-zinc-100 dark:border-zinc-800">
										<span className="text-zinc-500 italic">Waste Variance Factor</span>
										<span className="font-mono text-zinc-400">
											+{marginHealth.breakdown?.waste?.toLocaleString()} ETB
										</span>
									</div>
								)}
							</div>
						</div>

						<div className="flex items-center gap-4 pt-6 border-t border-zinc-100 dark:border-zinc-800">
							<Button
								variant="secondary"
								size="lg"
								onClick={() => setIsAuditModalOpen(false)}
								className="flex-1 rounded-xl"
							>
								Back to Edit
							</Button>
							<Button
								variant="primary"
								size="lg"
								onClick={handleConfirmSubmit}
								className="flex-1 rounded-xl"
								isLoading={createQuoteMutation.isPending || updateQuoteMutation.isPending}
							>
								Confirm & Save Quote
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	};

	return (
		<PageWrapper>
			<AuditModal />
			<div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4 sm:px-6 lg:px-8">
				<div className="max-w-5xl mx-auto">
					{/* Header Section */}
					<div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<button
								onClick={() => navigate('/crm/quotes')}
								className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors shadow-sm"
							>
								<ChevronLeft className="w-5 h-5" />
							</button>
							<div className="flex items-center gap-3">
								<div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-500/10">
									<FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
								</div>
								<div>
									<h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 italic">
										{isEditMode ? `Edit Quote ${id}` : 'Create New Quote'}
									</h1>
									<p className="text-sm text-zinc-500 dark:text-zinc-400">
										Precision Pricing & Service Configuration
									</p>
								</div>
							</div>
						</div>
					</div>



					<ProfitStrategist />

					<form onSubmit={handleSubmit} className="space-y-8">
						<QuoteDetailsSection
							form={form}
							handleChange={handleChange}
							quoteStatuses={quoteStatuses}
							servicesOptions={servicesOptions}
							readOnlyService={true}
							handleValidateCoupon={handleValidateCoupon}
							isValidatingCoupon={isValidatingCoupon}
							couponError={couponError}
							handleRemoveCoupon={handleRemoveCoupon}
							marginHealth={marginHealth}
							quoteInfo={quoteInfo}
							opportunities={quoteInfo.opportunities || []}
							taxOptions={taxOptions}
						/>

						<ProductListSection
							products={form.products}
							handleProductItemChange={handleProductItemChange}
							addProductField={addProductField}
							removeProductField={removeProductField}
							productsOptions={productsOptions}
						/>

						<TermsAndAttachmentsSection
							form={form}
							handleChange={handleChange}
							paymentTermsOptions={paymentTermsOptions}
							deliveryTermsOptions={deliveryTermsOptions}
							breakdown={getCalculationBreakdown()}
						/>

						<div className="flex justify-end gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
							<Button
								type="button"
								variant="secondary"
								size="lg"
								onClick={() => navigate('/crm/quotes')}
								className="px-8 rounded-xl"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								variant="primary"
								size="lg"
								icon={isEditMode ? null : Plus}
								className="px-8 rounded-xl"
							>
								{isEditMode ? 'Update Records' : 'Generate Quote'}
							</Button>
						</div>
					</form>
				</div>
			</div>
		</PageWrapper>
	);
};

export default CreateQuote;
