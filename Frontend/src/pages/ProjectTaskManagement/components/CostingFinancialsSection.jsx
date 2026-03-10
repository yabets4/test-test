import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { DollarSign, User, Briefcase, Percent, Banknote, ShieldAlert, TrendingUp } from 'lucide-react';

const CostingFinancialsSection = ({
    formData,
    handleChange,
    handleSelectChange,
    paymentStatuses,
    costingRules = []
}) => {
    const laborRates = costingRules.filter(r => r.type?.toLowerCase() === 'labor');
    const overheadRates = costingRules.filter(r => r.type?.toLowerCase() === 'overhead');

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-100/50 dark:border-emerald-800/50">
                    <DollarSign size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Financial Projections</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Labor intensive costing and profit analysis</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                    <Select
                        label="Labor Valuation Pool"
                        name="laborRuleId"
                        options={[
                            { value: '', label: 'Select Specialized Labor' },
                            ...laborRates.map(r => ({ value: r.rule_id, label: `${r.category} (${r.unit}: ${r.rate})` }))
                        ]}
                        value={formData.laborRuleId}
                        onChange={(value) => {
                            const rule = laborRates.find(r => r.rule_id === value);
                            handleSelectChange('laborRuleId', value);
                            if (rule) handleSelectChange('estimatedLaborCost', rule.rate);
                        }}
                        icon={<User size={18} className="text-slate-400" />}
                    />
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-1 flex justify-between">
                        <span>* Pool will be distributed based on effort & difficulty</span>
                        {formData.laborRuleId && (
                            <span className="text-blue-600 dark:text-blue-400">
                                Type: {laborRates.find(r => r.rule_id === formData.laborRuleId)?.unit || 'Fixed'}
                            </span>
                        )}
                    </div>
                </div>

                <div className="p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                    <Select
                        label="Overhead Allocation Policy"
                        name="overheadRuleId"
                        options={[
                            { value: '', label: 'Select Overhead Group' },
                            ...overheadRates.map(r => ({ value: r.rule_id, label: `${r.category} (${r.unit}: ${r.rate})` }))
                        ]}
                        value={formData.overheadRuleId}
                        onChange={(value) => {
                            const rule = overheadRates.find(r => r.rule_id === value);
                            handleSelectChange('overheadRuleId', value);
                            if (rule) handleSelectChange('estimatedOverhead', rule.rate);
                        }}
                        icon={<Briefcase size={18} className="text-slate-400" />}
                    />
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-1">
                        * Includes facility and administrative costs
                    </div>
                </div>

                <div className="p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                    <Input
                        label="Raw Material Baseline (Manual)"
                        name="estimatedMaterialCost"
                        type="number"
                        value={formData.estimatedMaterialCost}
                        onChange={handleChange}
                        placeholder="0.00"
                        icon={<DollarSign size={18} className="text-slate-400" />}
                    />
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-1">
                        * Inherited snapshot from Quote/Order for custom work
                    </div>
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-500/20">
                    <div className="flex items-center gap-3 mb-4">
                        <TrendingUp size={20} className="text-blue-200" />
                        <span className="text-xs font-bold uppercase tracking-widest opacity-80">Margin Optimization</span>
                    </div>
                    <label className="block text-sm font-medium mb-3 opacity-90">Target Profit Margin</label>
                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            <Input
                                name="estimatedProfitMargin"
                                type="number"
                                value={formData.estimatedProfitMargin}
                                onChange={handleChange}
                                placeholder="0"
                                icon={<Percent size={18} className="text-slate-400" />}
                                className="!bg-white/10 !border-white/20 !text-white placeholder:text-white/40 rounded-xl"
                            />
                        </div>
                        <div className="text-4xl font-black">%</div>
                    </div>
                    <p className="mt-4 text-[10px] leading-relaxed opacity-60">
                        Adjusting this value will recalculate the proposed sales price during project execution.
                    </p>
                </div>

                <div className="p-8 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <Banknote size={20} className="text-emerald-500" />
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Accounts Receivable</span>
                        </div>
                        <Select
                            label="Initial Deposit Status"
                            name="paymentReceivedDepositStatus"
                            options={paymentStatuses}
                            value={formData.paymentReceivedDepositStatus}
                            onChange={(value) => handleSelectChange('paymentReceivedDepositStatus', value)}
                            icon={<ShieldAlert size={18} className="text-orange-500" />}
                        />
                    </div>
                    {formData.paymentReceivedDepositStatus === 'Not Received' && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[10px] font-bold rounded-xl flex items-center gap-2">
                            Note: Work order might be blocked without deposit
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CostingFinancialsSection;
