import React from 'react';
import { Handshake, Truck, ShieldCheck } from 'lucide-react';
import SelectField from './SelectField.jsx';

const TermsAndAttachmentsSection = ({
    form,
    handleChange,
    paymentTermsOptions,
    deliveryTermsOptions,
    breakdown
}) => (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl rounded-[2.5rem] overflow-hidden transition-all duration-300 h-full">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-700/50 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 shadow-sm">
                <ShieldCheck size={24} />
            </div>
            <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">Policy & Compliance</h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-bold">Logistics & Repository</p>
            </div>
        </div>

        <div className="p-8 space-y-10">
            {/* Terms Section */}
            <div className="space-y-6">
                <SelectField
                    label="Payment Fulfillment Terms"
                    name="paymentTerms"
                    value={(form && (form.paymentTerms ?? "")) || ""}
                    onChange={handleChange}
                    options={paymentTermsOptions || []}
                    placeholder="Select terms..."
                    icon={Handshake}
                />
                <SelectField
                    label="Delivery Logistics Terms"
                    name="deliveryTerms"
                    value={(form && (form.deliveryTerms ?? "")) || ""}
                    onChange={handleChange}
                    options={deliveryTermsOptions || []}
                    placeholder="Select terms..."
                    icon={Truck}
                />

                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2 ml-1">
                        Warranty Information
                    </label>
                    <textarea
                        name="warranty_information"
                        value={form.warranty_information || ""}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Specify warranty coverage..."
                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2 ml-1">
                        Legal Terms & Conditions
                    </label>
                    <textarea
                        name="legal_terms"
                        value={form.legal_terms || ""}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Additional legal boilerplate..."
                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none"
                    />
                </div>

                {/* Final Price Display */}
                {breakdown && (
                    <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                                <span>Base Cost Basis</span>
                                <span>{(breakdown.totalBaseCost || 0).toLocaleString()} ETB</span>
                            </div>
                            {(breakdown.marginAmount || 0) > 0 && (
                                <div className="flex justify-between text-[11px] font-bold text-emerald-500 uppercase tracking-widest">
                                    <span>Profit Margin ({breakdown.marginPercent || 0}%)</span>
                                    <span>+{(breakdown.marginAmount || 0).toLocaleString()} ETB</span>
                                </div>
                            )}
                            {((breakdown.strategicDiscountAmount || 0) > 0 || (breakdown.couponDiscountAmount || 0) > 0) && (
                                <div className="flex justify-between text-[11px] font-bold text-rose-500 uppercase tracking-widest">
                                    <span>Applied Discounts</span>
                                    <span>-{((breakdown.strategicDiscountAmount || 0) + (breakdown.couponDiscountAmount || 0)).toLocaleString()} ETB</span>
                                </div>
                            )}
                            <div className="flex justify-between text-[11px] font-bold text-blue-500 uppercase tracking-widest">
                                <span>Taxation ({form.tax || 0}%)</span>
                                <span>+{(breakdown.taxAmount || 0).toLocaleString()} ETB</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-end pt-4 border-t border-slate-100 dark:border-slate-800/50">
                            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Total Estimated Value</span>
                            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                                {(breakdown.finalTotal || 0).toLocaleString()} <span className="text-sm opacity-60">ETB</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Note about attachments */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    File attachments are managed at the Sales Order stage.
                </p>
            </div>
        </div>
    </div>
);

export default TermsAndAttachmentsSection;