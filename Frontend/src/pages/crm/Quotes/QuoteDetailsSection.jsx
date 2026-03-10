import React from 'react';
import { User, Tag, Percent, Calendar, DollarSign, Hash, ClipboardCheck, Zap, Users, Clock, Handshake, ShieldCheck, AlertTriangle, ShieldAlert, MapPin, Globe, Briefcase, TrendingUp, Trash2, Plus, ChevronDown, Database, X } from 'lucide-react';
import InputField from './InputField.jsx';
import SelectField from './SelectField.jsx';

const QuoteDetailsSection = ({
    form,
    handleChange,
    customers,
    quoteStatuses,
    servicesOptions,
    readOnlyCustomer = false,
    readOnlyService = false,
    handleValidateCoupon,
    handleRemoveCoupon,
    isValidatingCoupon,
    couponError,
    marginHealth = null,
    quoteInfo = {},
    opportunities = [],
    taxOptions = []
}) => {
    const laborRules = (quoteInfo.rules || []).filter(r => r.type?.toLowerCase() === 'labor');
    const overheadRules = (quoteInfo.rules || []).filter(r => r.type?.toLowerCase() === 'overhead');
    const materialOptions = quoteInfo.materials || [];


    return (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl rounded-[2.5rem] overflow-hidden transition-all duration-300">
            <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-700/50 flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 shadow-sm">
                    <ClipboardCheck size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">Strategic Configuration</h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-bold">Profile & Meta Parameters</p>
                </div>
            </div>

            <div className="p-8 space-y-12">
                {/* Section 1: Entity Profile & LifeCycle */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                            <User size={16} />
                        </div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">Entity & Lifecycle</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <SelectField
                            label="Linked Price Inquiry (Opportunity)"
                            name="opportunity_id"
                            value={form.opportunity_id}
                            onChange={(e) => {
                                handleChange(e);
                                if (!e.target.value) {
                                    // Clear auto-filled fields if op is deselected
                                    handleChange({ target: { name: 'customer_name', value: '' } });
                                    handleChange({ target: { name: 'customer_id', value: '' } });
                                    handleChange({ target: { name: 'lead_id', value: '' } });
                                }
                            }}
                            options={opportunities}
                            placeholder="Optional: Link to price inquiry..."
                            icon={TrendingUp}
                            disabled={!!form.quote_id}
                        />
                        {!form.opportunity_id && (
                            <SelectField
                                label="Direct Customer / Lead"
                                name="source_id"
                                value={form.customer_id || form.lead_id || ""}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    const isLead = val?.startsWith('LEAD-');
                                    handleChange({ target: { name: isLead ? 'lead_id' : 'customer_id', value: val } });
                                    handleChange({ target: { name: isLead ? 'customer_id' : 'lead_id', value: '' } });

                                    const selected = [...(quoteInfo.customers || []), ...(quoteInfo.leads || [])].find(x => x.value === val);
                                    if (selected) {
                                        handleChange({ target: { name: 'customer_name', value: selected.label } });
                                    }
                                }}
                                options={[
                                    { label: '--- Customers ---', value: '', disabled: true },
                                    ...(quoteInfo.customers || []),
                                    { label: '--- Leads ---', value: '', disabled: true },
                                    ...(quoteInfo.leads || [])
                                ]}
                                placeholder="Select recipient..."
                                icon={User}
                            />
                        )}
                        <InputField
                            label="Service / Subject"
                            name="service"
                            value={form.service}
                            onChange={handleChange}
                            placeholder="Proposal for..."
                            required
                            icon={Handshake}
                        />
                        <SelectField
                            label="Lifecycle Status"
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            options={quoteStatuses}
                            icon={ClipboardCheck}
                        />
                    </div>
                </section>

                {/* Section 2: Proposal Dynamics */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                            <Tag size={16} />
                        </div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">Proposal Parameters</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <InputField
                            label="Strategic Discount (%)"
                            name="discount"
                            value={form.discount}
                            onChange={handleChange}
                            placeholder="0.00"
                            icon={Tag}
                        />
                        <SelectField
                            label="Taxation Rate"
                            name="tax"
                            value={form.tax}
                            onChange={handleChange}
                            options={taxOptions}
                            placeholder="Select Tax..."
                            icon={Percent}
                            required
                        />
                        <InputField
                            label="Proposal Expiry"
                            name="expirationDate"
                            value={form.expirationDate}
                            onChange={handleChange}
                            type="date"
                            required
                            icon={Calendar}
                        />
                        <InputField
                            label="Iterative Version"
                            name="version"
                            value={form.version}
                            onChange={handleChange}
                            icon={Hash}
                            type="number"
                            min="1"
                            disabled
                            className="bg-slate-50/50 dark:bg-slate-900/50"
                        />
                    </div>
                </section>

                {/* Section 3: Financial Strategy Baseline */}
                <section className="p-8 bg-slate-50/50 dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-slate-800/50">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2.5 bg-emerald-500/10 rounded-2xl text-emerald-600">
                            <TrendingUp size={20} />
                        </div>
                        <div>
                            <h4 className="text-sm font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">Strategic Pricing Baseline</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Profitability Controls & Cost Identification</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                        <InputField
                            label="Target Profit Margin (%)"
                            name="estimatedProfitMargin"
                            type="number"
                            icon={TrendingUp}
                            value={form.estimatedProfitMargin}
                            onChange={handleChange}
                            placeholder="e.g. 25"
                        />
                    </div>

                    {/* Strategic Pricing Snapshot */}
                    <div className="md:col-span-4 bg-slate-50/50 dark:bg-slate-900/50 p-6 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 mb-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <Zap size={20} className="text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Precision Pricing Baseline</h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">Snapshot manual costing for Margin Health overrides</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            {/* Labor Strategy */}
                            <div className="flex-1">
                                <SelectField
                                    label="Labor Strategy"
                                    name="estimatedLaborCost"
                                    value={form.estimatedLaborCost || ""}
                                    onChange={handleChange}
                                    icon={Users}
                                    options={[
                                        { value: "", label: "No Labor Pool" },
                                        ...laborRules.map(r => ({
                                            value: JSON.stringify({ rate: r.rate, unit: r.unit, id: r.rule_id }),
                                            label: `${r.category} (${r.unit.includes('Percentage') ? r.rate + '%' : r.rate + ' ETB Fixed'})`
                                        }))
                                    ]}
                                />
                            </div>

                            {/* Overhead Strategy */}
                            <div className="flex-1">
                                <SelectField
                                    label="Overhead Strategy"
                                    name="estimatedOverhead"
                                    value={form.estimatedOverhead || ""}
                                    onChange={handleChange}
                                    icon={Briefcase}
                                    options={[
                                        { value: "", label: "No Overhead Buffer" },
                                        ...overheadRules.map(r => ({
                                            value: JSON.stringify({ rate: r.rate, unit: r.unit, id: r.rule_id }),
                                            label: `${r.category} (${r.unit.includes('Percentage') ? r.rate + '%' : r.rate + ' ETB Fixed'})`
                                        }))
                                    ]}
                                />
                            </div>

                            {/* Raw Material Baseline - Multi-Select */}
                            <div className="bg-slate-50/50 dark:bg-slate-900/50 p-5 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                                <div className="flex justify-between items-center mb-4">
                                    <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                        Raw Material Baseline <span className="text-[9px] opacity-70 font-normal normal-case tracking-normal">(Optional)</span>
                                    </label>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                        {(form.raw_materials_snapshot || []).length} Items
                                    </span>
                                </div>

                                <div className="space-y-3 mb-4">
                                    {form.raw_materials_snapshot && form.raw_materials_snapshot.map((mat, idx) => (
                                        <div key={idx} className="group flex gap-3 items-center bg-white dark:bg-slate-800 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm transition-all hover:border-blue-500/30 dark:hover:border-blue-400/30">
                                            <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-500">
                                                <Database size={14} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                                                    {mat.name}
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-medium">
                                                    {mat.cost} ETB / {mat.uom}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 rounded-lg p-1">
                                                <input
                                                    type="number"
                                                    value={mat.quantity}
                                                    onChange={(e) => {
                                                        const updated = [...form.raw_materials_snapshot];
                                                        updated[idx].quantity = parseFloat(e.target.value) || 0;
                                                        handleChange({ target: { name: 'raw_materials_snapshot', value: updated } });
                                                    }}
                                                    className="w-16 bg-transparent text-center text-xs font-bold text-slate-700 dark:text-slate-200 p-1 border-none outline-none focus:ring-0"
                                                    placeholder="Qty"
                                                />
                                                <span className="text-[9px] font-bold text-slate-400 pr-1">{mat.uom}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const updated = form.raw_materials_snapshot.filter((_, i) => i !== idx);
                                                    handleChange({ target: { name: 'raw_materials_snapshot', value: updated } });
                                                }}
                                                className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}

                                    {(!form.raw_materials_snapshot || form.raw_materials_snapshot.length === 0) && (
                                        <div className="text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                                            <div className="space-y-2">
                                                <Database size={24} className="mx-auto text-slate-300 dark:text-slate-700" />
                                                <p className="text-xs text-slate-400 font-medium">No materials added to baseline.</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                        <Plus size={16} className="text-blue-500" />
                                    </div>
                                    <select
                                        className="w-full pl-10 pr-10 py-3 rounded-xl bg-white dark:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none appearance-none cursor-pointer transition-all"
                                        onChange={(e) => {
                                            if (!e.target.value) return;
                                            const selected = materialOptions.find(m => m.id === e.target.value);
                                            if (selected) {
                                                const current = form.raw_materials_snapshot || [];
                                                if (!current.find(c => c.id === selected.id)) {
                                                    const updated = [...current, {
                                                        id: selected.id,
                                                        name: selected.name,
                                                        cost: selected.cost,
                                                        uom: selected.uom,
                                                        quantity: 1
                                                    }];
                                                    handleChange({ target: { name: 'raw_materials_snapshot', value: updated } });
                                                }
                                            }
                                            e.target.value = "";
                                        }}
                                        defaultValue=""
                                    >
                                        <option value="" disabled>Add Raw Material Snapshot...</option>
                                        {materialOptions.map(m => (
                                            <option key={m.id} value={m.id} className="text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800">
                                                {m.name} ({m.cost} ETB / {m.uom})
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                        <ChevronDown size={16} className="text-slate-400" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                        {/* Margin Health Audit */}


                        {/* Coupon Application - Distinct UI */}
                        <div className="md:col-span-2 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-fuchsia-600/5 dark:from-violet-900/20 dark:to-fuchsia-900/20 rounded-[2rem]" />
                            <div className="absolute inset-0 border-2 border-dashed border-violet-200 dark:border-violet-800 rounded-[2rem] group-hover:border-violet-400 transition-colors" />

                            <div className="relative p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl text-white shadow-lg shadow-violet-500/20">
                                        <Tag size={16} />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-black uppercase tracking-widest bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">Campaign Marketing</h4>
                                        <p className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">Promo Code Injection</p>
                                    </div>
                                </div>

                                <div className="flex gap-3 items-end">
                                    <div className="flex-1">
                                        <InputField
                                            name="coupon_code"
                                            value={form.coupon_code}
                                            onChange={handleChange}
                                            placeholder="ENTER PROMO CODE"
                                            icon={Tag}
                                            className="!bg-white dark:!bg-slate-950 !border-violet-100 dark:!border-violet-900/50 focus:!border-violet-500 !text-violet-700 dark:!text-violet-300"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleValidateCoupon}
                                        disabled={isValidatingCoupon || !form.coupon_code}
                                        className={`px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-lg ${isValidatingCoupon
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:shadow-violet-500/25 hover:scale-105 active:scale-95'
                                            }`}
                                    >
                                        {isValidatingCoupon ? 'Validating...' : 'Apply Code'}
                                    </button>
                                </div>

                                {couponError && (
                                    <div className="mt-3 flex items-center gap-2 text-rose-500 text-[10px] font-bold uppercase tracking-wider bg-rose-50 dark:bg-rose-900/20 py-2 px-3 rounded-lg border border-rose-100 dark:border-rose-900/50">
                                        <ShieldAlert size={12} />
                                        {couponError}
                                    </div>
                                )}

                                {form.coupon_discount_amount > 0 && (
                                    <div className="mt-3 py-3 px-4 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-600 rounded-xl border border-emerald-100 dark:border-emerald-900/30 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck size={14} className="text-emerald-500" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Coupon Applied</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-sm text-emerald-700 dark:text-emerald-400">
                                                -{form.coupon_discount_amount.toLocaleString()} ETB
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleRemoveCoupon}
                                                className="w-6 h-6 flex items-center justify-center rounded-full bg-white/50 hover:bg-rose-500 hover:text-white text-emerald-600 transition-all shadow-sm"
                                                title="Remove Coupon"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 4: Logistics & Location Snapshot */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                            <MapPin size={16} />
                        </div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">Logistics & Location Snapshot</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2 ml-1">
                                <MapPin size={12} className="text-blue-500" /> Billing Destination
                            </label>
                            <textarea
                                name="billingAddress"
                                value={form.billingAddress || ""}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Invoiced address baseline..."
                                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2 ml-1">
                                <Globe size={12} className="text-emerald-500" /> Shipping Destination
                            </label>
                            <textarea
                                name="shippingAddress"
                                value={form.shippingAddress || ""}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Delivery terminal baseline..."
                                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none"
                            />
                        </div>

                        <div className="flex flex-col justify-end">
                            {form.latitude && form.longitude ? (
                                <div className="p-6 rounded-[2rem] bg-slate-950 text-white shadow-xl shadow-slate-900/20 border border-slate-800">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                                            <Globe size={16} />
                                        </div>
                                        <div>
                                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-300">Site Coordinates</h5>
                                            <p className="text-[9px] text-slate-500 uppercase font-bold">Immutable Snapshot</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between py-2 border-b border-white/5">
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Latitude</span>
                                            <span className="text-sm font-mono text-blue-400">{Number(form.latitude).toFixed(6)}</span>
                                        </div>
                                        <div className="flex items-center justify-between py-2">
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Longitude</span>
                                            <span className="text-sm font-mono text-emerald-400">{Number(form.longitude).toFixed(6)}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex items-center justify-center p-6 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-center">
                                    <div className="space-y-2">
                                        <MapPin size={24} className="mx-auto opacity-20" />
                                        <p className="text-[10px] font-bold uppercase tracking-widest">No Coordinates Linked</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default QuoteDetailsSection;