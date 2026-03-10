import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  useCostingRules,
  useCreateCostingRule,
  useUpdateCostingRule,
  useDeleteCostingRule
} from '../hooks/useCosting';
import {
  Sparkles, ShieldCheck, Clock, CheckCircle, AlertCircle, XCircle, ShieldAlert, DollarSign, BriefcaseBusiness,
  Activity, Building, PlusCircle, Edit, Trash2, ChevronRight
} from 'lucide-react';

const rateUnitOptions = [
  { value: 'Percentage of Project Total', label: 'Percentage of Project Total' },
  { value: 'Fixed Project Pool', label: 'Fixed Project Pool' },
];

const statusOptions = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

const CostingSettingsPage = () => {
  const { data: laborRatesData, isLoading: isLoadingLabor } = useCostingRules({ type: 'labor' });
  const { data: overheadRatesData, isLoading: isLoadingOverhead } = useCostingRules({ type: 'overhead' });
  const { data: wasteRulesData, isLoading: isLoadingWaste } = useCostingRules({ type: 'waste' });
  const createRule = useCreateCostingRule();
  const updateRule = useUpdateCostingRule();
  const deleteRule = useDeleteCostingRule();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [ruleType, setRuleType] = useState(null);

  const [formData, setFormData] = useState({
    category: '',
    rate: '',
    unit: 'Percentage of Project Total',
    description: '',
    effectiveStartDate: new Date(),
    effectiveEndDate: null,
    status: 'Active',
    delay_penalty_per_day: 0,
    qc_failure_penalty: 0,
    waste_factor: 0.05,
  });
  const [formErrors, setFormErrors] = useState({});

  const laborRates = useMemo(() => laborRatesData?.data || [], [laborRatesData]);
  const overheadRates = useMemo(() => overheadRatesData?.data || [], [overheadRatesData]);
  const wasteRates = useMemo(() => wasteRulesData?.data || [], [wasteRulesData]);
  const loading = isLoadingLabor || isLoadingOverhead || isLoadingWaste;

  const handleOpenModal = (type, rule = null) => {
    setRuleType(type);
    setEditingRule(rule);
    if (rule) {
      setFormData({
        ...rule,
        effectiveStartDate: rule.effective_start_date ? new Date(rule.effective_start_date) : null,
        effectiveEndDate: rule.effective_end_date ? new Date(rule.effective_end_date) : null,
        delay_penalty_per_day: rule.delay_penalty_per_day || 0,
        qc_failure_penalty: rule.qc_failure_penalty || 0,
        waste_factor: rule.waste_factor || 0.05,
      });
    } else {
      setFormData({
        category: '',
        rate: '',
        unit: 'Percentage of Project Total',
        description: '',
        effectiveStartDate: new Date(),
        effectiveEndDate: null,
        status: 'Active',
        delay_penalty_per_day: 0,
        qc_failure_penalty: 0,
        waste_factor: 0.05,
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRule(null);
    setRuleType(null);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date, name) => {
    setFormData(prev => ({ ...prev, [name]: date }));
  };

  const validateForm = useCallback(() => {
    let newErrors = {};
    if (!formData.category.trim()) newErrors.category = 'Category is required.';

    if (ruleType === 'waste') {
      if (formData.waste_factor === '' || isNaN(parseFloat(formData.waste_factor)) || parseFloat(formData.waste_factor) < 0) {
        newErrors.waste_factor = 'Waste factor must be a positive number (e.g., 0.05 for 5%).';
      }
    } else {
      if (!formData.rate || isNaN(parseFloat(formData.rate)) || parseFloat(formData.rate) <= 0) {
        newErrors.rate = 'Rate must be a positive number.';
      }
    }

    if (!formData.unit.trim()) newErrors.unit = 'Unit is required.';
    if (!formData.effectiveStartDate) newErrors.effectiveStartDate = 'Effective Start Date is required.';

    if (formData.effectiveEndDate && formData.effectiveStartDate && formData.effectiveEndDate < formData.effectiveStartDate) {
      newErrors.effectiveEndDate = 'End date cannot be before start date.';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSaveRule = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const ruleToSave = {
      ...formData,
      type: ruleType,
      rate: ruleType === 'waste' ? 0 : parseFloat(formData.rate),
      delay_penalty_per_day: parseFloat(formData.delay_penalty_per_day || 0),
      qc_failure_penalty: parseFloat(formData.qc_failure_penalty || 0),
      waste_factor: parseFloat(formData.waste_factor || 0.05),
      effective_start_date: formData.effectiveStartDate ? formData.effectiveStartDate.toISOString().split('T')[0] : null,
      effective_end_date: formData.effectiveEndDate ? formData.effectiveEndDate.toISOString().split('T')[0] : null,
    };

    try {
      if (editingRule) {
        await updateRule.mutateAsync({ ruleId: editingRule.rule_id, data: ruleToSave });
      } else {
        await createRule.mutateAsync(ruleToSave);
      }
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save rule:', error);
      setFormErrors({ form: 'Failed to save rule. Please try again.' });
    }
  };

  const handleDeleteRule = async (id, type) => {
    if (!window.confirm('Decommission this costing parameter permanently?')) return;
    try {
      await deleteRule.mutateAsync(id);
    } catch (error) {
      console.error('Deletion failure:', error);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? dateStr : date.toISOString().split('T')[0];
    } catch {
      return dateStr;
    }
  };

  const renderRuleTable = (rules, type) => (
    <div className="overflow-x-auto">
      {rules.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700">
          <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No {type} parameters instantiated.</p>
        </div>
      ) : (
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Category</th>
              <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Valuation</th>
              {type === 'labor' && <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Penalties (Delay/QC)</th>}
              <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
              <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rules.map((rule, idx) => (
              <motion.tr
                key={rule.rule_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-6 py-5">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{rule.category}</span>
                    <span className="text-[10px] text-slate-400 font-medium truncate max-w-[200px]">{rule.description || 'No description provided'}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-col">
                    {type === 'waste' ? (
                      <span className="text-sm font-black text-rose-500">
                        {(parseFloat(rule.waste_factor || 0) * 100).toFixed(1)}% ({rule.waste_factor} multiplier)
                      </span>
                    ) : (
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {rule.unit.includes('Percentage') ? `${rule.rate}%` : `$${parseFloat(rule.rate || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">{rule.unit}</span>
                  </div>
                </td>
                {type === 'labor' && (
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Delay</span>
                        <span className="text-xs font-bold text-rose-500">${parseFloat(rule.delay_penalty_per_day || 0).toFixed(2)}/day</span>
                      </div>
                      <div className="w-px h-6 bg-slate-100 dark:bg-slate-800" />
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">QC Failure</span>
                        <span className="text-xs font-bold text-rose-600">${parseFloat(rule.qc_failure_penalty || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </td>
                )}
                <td className="px-6 py-5">
                  <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ring-1 ${rule.status === 'Active'
                    ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20'
                    : 'bg-slate-500/10 text-slate-600 ring-slate-500/20'
                    }`}>
                    {rule.status}
                  </span>
                </td>
                <td className="px-6 py-5 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenModal(type, rule)}
                      className="p-2 h-auto rounded-lg hover:bg-white dark:hover:bg-slate-900 shadow-sm"
                    >
                      <Edit className="w-4 h-4 text-indigo-500" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDeleteRule(rule.rule_id, type)}
                      className="p-2 h-auto rounded-lg hover:bg-rose-500 hover:text-white shadow-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit bg-slate-50/30 dark:bg-slate-950/30 rounded-[3rem]">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-emerald-500 to-indigo-600 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-3 py-1.5 rounded-full bg-white dark:bg-slate-950 shadow-sm">
              <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
              Fiscal Architecture
            </span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter flex items-center gap-4">
            Costing Settings
            <Sparkles className="w-8 h-8 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium italic text-lg pr-4 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
            Define valuation pools and penalty structures for labor and strategic overhead.
          </p>
        </motion.div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl" />

              <div className="p-10">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl ${ruleType === 'labor' ? 'bg-indigo-600 text-white shadow-indigo-500/20' :
                        ruleType === 'overhead' ? 'bg-emerald-600 text-white shadow-emerald-500/20' :
                          'bg-rose-600 text-white shadow-rose-500/20'
                      } shadow-lg`}>
                      {ruleType === 'labor' ? <BriefcaseBusiness size={28} /> : ruleType === 'overhead' ? <Building size={28} /> : <AlertCircle size={28} />}
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-1">{editingRule ? 'Modify Parameter' : 'Initialize Parameter'}</p>
                      <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {ruleType === 'labor' ? 'Labor Strategy' : ruleType === 'overhead' ? 'Overhead Strategy' : 'Waste Strategy'}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="p-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"
                  >
                    <XCircle size={24} />
                  </button>
                </div>

                <form onSubmit={handleSaveRule} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input
                      label="Strategic Category"
                      name="category"
                      value={formData.category}
                      onChange={handleFormChange}
                      placeholder={ruleType === 'labor' ? 'e.g., Technical Assembly' : 'e.g., Facility Load'}
                      required
                      error={formErrors.category}
                      className="rounded-3xl border-2 py-4 h-auto"
                    />
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block ml-1">Valuation Rule</label>
                      <Select
                        name="unit"
                        value={formData.unit}
                        onChange={handleFormChange}
                        options={rateUnitOptions}
                        required
                        className="rounded-3xl border-2 py-1 h-auto"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {ruleType === 'waste' ? (
                      <Input
                        label="Waste Factor Multiplier (e.g., 0.05 for 5%)"
                        name="waste_factor"
                        type="number"
                        step="0.01"
                        value={formData.waste_factor}
                        onChange={handleFormChange}
                        placeholder="0.05"
                        required
                        error={formErrors.waste_factor}
                        className="rounded-3xl border-2 font-black text-xl py-4 h-auto"
                      />
                    ) : (
                      <Input
                        label={formData.unit.includes('Percentage') ? "Pool Percentage (%)" : "Fixed Pool Amount ($)"}
                        name="rate"
                        type="number"
                        step="0.01"
                        value={formData.rate}
                        onChange={handleFormChange}
                        placeholder="0.00"
                        required
                        error={formErrors.rate}
                        className="rounded-3xl border-2 font-black text-xl py-4 h-auto"
                      />
                    )}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block ml-1">Lifecycle Status</label>
                      <Select
                        name="status"
                        value={formData.status}
                        onChange={handleFormChange}
                        options={statusOptions}
                        className="rounded-3xl border-2 py-1 h-auto"
                      />
                    </div>
                  </div>

                  {ruleType === 'labor' && (
                    <div className="p-8 bg-rose-500/5 dark:bg-rose-500/10 rounded-[2.5rem] border-2 border-rose-100 dark:border-rose-900/30">
                      <div className="flex items-center gap-3 mb-6">
                        <ShieldAlert size={20} className="text-rose-500" />
                        <h4 className="text-sm font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">Penalty Enforcement</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Input
                          label="Delay Penalty ($/Day)"
                          name="delay_penalty_per_day"
                          type="number"
                          step="0.01"
                          value={formData.delay_penalty_per_day}
                          onChange={handleFormChange}
                          placeholder="0.00"
                          className="rounded-2xl border-2 bg-white dark:bg-slate-900 border-rose-100 dark:border-rose-900/20"
                        />
                        <Input
                          label="QC Failure Penalty ($)"
                          name="qc_failure_penalty"
                          type="number"
                          step="0.01"
                          value={formData.qc_failure_penalty}
                          onChange={handleFormChange}
                          placeholder="0.00"
                          className="rounded-2xl border-2 bg-white dark:bg-slate-900 border-rose-100 dark:border-rose-900/20"
                        />
                      </div>
                    </div>
                  )}

                  <Input
                    label="Executive Context"
                    name="description"
                    value={formData.description}
                    onChange={handleFormChange}
                    placeholder="Rationale for this valuation model..."
                    type="textarea"
                    className="rounded-3xl border-2"
                  />

                  <div className="flex items-center justify-between gap-6 pt-4">
                    <div className="flex gap-4">
                      <DatePicker
                        selected={formData.effectiveStartDate}
                        onChange={(date) => handleDateChange(date, 'effectiveStartDate')}
                        dateFormat="yyyy-MM-dd"
                        className="bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-4 py-3 text-xs font-bold text-slate-500"
                        placeholderText="Start Date"
                      />
                    </div>
                    <div className="flex items-center gap-4">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleCloseModal}
                        className="h-14 px-8 rounded-2xl font-bold border-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="h-14 px-12 rounded-2xl bg-slate-900 dark:bg-indigo-600 text-white font-black uppercase tracking-widest text-xs shadow-2xl shadow-indigo-500/20 group"
                      >
                        {editingRule ? 'Update Parameter' : 'Initialize Rule'}
                        <ChevronRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex flex-col justify-center items-center h-[50vh] space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-slate-500 animate-pulse font-medium">Resolving Fiscal Parameters...</p>
        </div>
      ) : (
        <div className="space-y-16">
          {/* Labor Costing Rules Section */}
          <div className="relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 px-4">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-center shadow-xl shadow-indigo-500/20">
                  <BriefcaseBusiness className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Labor Valuation Pools</h2>
                  <p className="text-slate-400 text-sm font-black uppercase tracking-widest opacity-60 mt-1">Human resource strategic allocation</p>
                </div>
              </div>
              <Button
                onClick={() => handleOpenModal('labor')}
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800 hover:border-indigo-500 hover:text-indigo-600 shadow-xl px-8 h-14 rounded-2xl group transition-all duration-500 font-black uppercase tracking-widest text-xs"
              >
                <PlusCircle className="w-5 h-5 mr-3 group-hover:rotate-180 transition-transform duration-700" />
                Add labor Strategy
              </Button>
            </div>
            <Card className="p-2 rounded-[3.5rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden backdrop-blur-3xl">
              {renderRuleTable(laborRates, 'labor')}
            </Card>
          </div>

          {/* Overhead Costing Rules Section */}
          <div className="relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 px-4">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-[2rem] bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-500/20">
                  <Building className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Overhead Buffers</h2>
                  <p className="text-slate-400 text-sm font-black uppercase tracking-widest opacity-60 mt-1">Operational contingency models</p>
                </div>
              </div>
              <Button
                onClick={() => handleOpenModal('overhead')}
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800 hover:border-emerald-500 hover:text-emerald-600 shadow-xl px-8 h-14 rounded-2xl group transition-all duration-500 font-black uppercase tracking-widest text-xs"
              >
                <PlusCircle className="w-5 h-5 mr-3 group-hover:rotate-180 transition-transform duration-700" />
                Add Overhead Factor
              </Button>
            </div>
            <Card className="p-2 rounded-[3.5rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden backdrop-blur-3xl">
              {renderRuleTable(overheadRates, 'overhead')}
            </Card>
          </div>

          {/* Waste Factor Rules Section */}
          <div className="relative pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 px-4 mt-8">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-[2rem] bg-rose-600 text-white flex items-center justify-center shadow-xl shadow-rose-500/20">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Waste Allowances</h2>
                  <p className="text-slate-400 text-sm font-black uppercase tracking-widest opacity-60 mt-1">Material scrap & waste forecasting</p>
                </div>
              </div>
              <Button
                onClick={() => handleOpenModal('waste')}
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800 hover:border-rose-500 hover:text-rose-600 shadow-xl px-8 h-14 rounded-2xl group transition-all duration-500 font-black uppercase tracking-widest text-xs"
              >
                <PlusCircle className="w-5 h-5 mr-3 group-hover:rotate-180 transition-transform duration-700" />
                Add Waste Config
              </Button>
            </div>
            <Card className="p-2 rounded-[3.5rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden backdrop-blur-3xl">
              {renderRuleTable(wasteRates, 'waste')}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default CostingSettingsPage;
