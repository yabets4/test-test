import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDynamicRules, useCreateRule, useUpdateRule, useDeleteRule, useBomsList } from '../hooks/useBoms';
import { useProduct } from '../hooks/useProducts';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Settings, PlusCircle, Edit, Trash2, GitBranch, Lightbulb,
  Save, XCircle, ChevronRight, LayoutList, ClipboardCheck,
  Zap, Sparkles, Activity, Layers, Info, CheckCircle, AlertCircle,
  GanttChartSquare, Workflow, Cpu, Boxes
} from 'lucide-react';

const mapActionToDB = (action) => {
  if (action.type === 'ADD_COMPONENT') {
    return {
      type: 'add_component',
      new_component: {
        component_id: action.componentId,
        id: action.componentId,
        name: action.componentName,
        quantity: Number(action.quantity),
        unit: action.unit
      }
    };
  } else if (action.type === 'REMOVE_COMPONENT') {
    return {
      type: 'remove_component',
      target_component_id: action.componentId,
      componentName: action.componentName
    };
  } else if (action.type === 'SET_QUANTITY') {
    return {
      type: 'modify_quantity',
      target_component_id: action.componentId,
      quantity_modifier: Number(action.quantity),
      componentName: action.componentName
    };
  }
  return action;
};

const mapActionToUI = (dbAction) => {
  if (dbAction.type === 'add_component') {
    return {
      type: 'ADD_COMPONENT',
      componentId: dbAction.new_component?.component_id || dbAction.new_component?.id || '',
      componentName: dbAction.new_component?.name || '',
      quantity: dbAction.new_component?.quantity || 1,
      unit: dbAction.new_component?.unit || 'pcs'
    };
  } else if (dbAction.type === 'remove_component') {
    return {
      type: 'REMOVE_COMPONENT',
      componentId: dbAction.target_component_id || '',
      componentName: dbAction.componentName || dbAction.target_component_id || ''
    };
  } else if (dbAction.type === 'modify_quantity') {
    return {
      type: 'SET_QUANTITY',
      componentId: dbAction.target_component_id || '',
      componentName: dbAction.componentName || dbAction.target_component_id || '',
      quantity: dbAction.quantity_modifier || 1,
      unit: 'pcs'
    };
  }
  return dbAction;
};

const DynamicBOMRulesPage = () => {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [ruleFormData, setRuleFormData] = useState({
    name: '',
    description: '',
    priority: 100,
    status: 'Active',
    conditions: [{ type: 'attribute', attributeId: '', operator: '==', value: '' }],
    actions: [{ type: 'ADD_COMPONENT', componentId: '', componentName: '', quantity: 1, unit: 'pcs' }],
  });
  const [formErrors, setFormErrors] = useState({});

  const { data: bomsData, isLoading: bomsLoading } = useBomsList();
  const bomsResp = bomsData && bomsData.data ? bomsData.data : bomsData;
  const boms = Array.isArray(bomsResp) ? bomsResp : (bomsResp && bomsResp.items ? bomsResp.items : []);

  const currentBOM = useMemo(() => boms.find(b => (b.id || b.bom_id) === selectedProductId), [boms, selectedProductId]);
  const effectiveProductId = currentBOM ? (currentBOM.product_id || currentBOM.productId) : null;

  // Fetch current product details to get available attributes
  const { data: currentProductResponse } = useProduct(effectiveProductId);
  const currentProductFull = currentProductResponse?.data || currentProductResponse;

  const availableAttributes = useMemo(() => {
    const rawAttrs = currentProductFull?.configurable_attributes ?? currentProductFull?.configurableAttributes;
    if (!rawAttrs) return [];

    let parsed = [];
    try {
      parsed = typeof rawAttrs === 'string' ? JSON.parse(rawAttrs) : rawAttrs;
    } catch (e) {
      console.warn('Failed to parse personalization properties:', e);
      parsed = Array.isArray(rawAttrs) ? rawAttrs : [];
    }

    if (!Array.isArray(parsed)) return [];

    return parsed.map(attr => ({
      id: attr.id || attr.name || Math.random().toString(36).substr(2, 9),
      name: attr.name || 'Unnamed Property',
      type: attr.type || 'select',
      options: Array.isArray(attr.options) ? attr.options : [],
      min: attr.min ?? 0,
      max: attr.max ?? 0,
      unit: attr.unit || ''
    }));
  }, [currentProductFull]);

  const { data: rulesData, isLoading: rulesLoading, refetch: refetchRules } = useDynamicRules(effectiveProductId);
  const createRuleMut = useCreateRule();
  const updateRuleMut = useUpdateRule();
  const deleteRuleMut = useDeleteRule();

  useEffect(() => {
    setLoading(!!rulesLoading);
    if (Array.isArray(rulesData)) setRules(rulesData);
    else setRules([]);
  }, [rulesData, rulesLoading]);

  const handleProductSelectChange = (e) => {
    setSelectedProductId(e.target.value);
  };

  const handleOpenModal = (rule = null) => {
    setEditingRule(rule);
    if (rule) {
      setRuleFormData({
        ...rule,
        actions: rule.actions ? rule.actions.map(mapActionToUI) : []
      });
    } else {
      setRuleFormData({
        name: '',
        description: '',
        priority: 100,
        status: 'Active',
        conditions: [{ type: 'attribute', attributeId: '', operator: '==', value: '' }],
        actions: [{ type: 'ADD_COMPONENT', componentId: '', componentName: '', quantity: 1, unit: 'pcs' }],
      });
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRule(null);
  };

  const handleRuleFormChange = (e) => {
    const { name, value } = e.target;
    setRuleFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleConditionChange = (index, field, value) => {
    const newConditions = [...ruleFormData.conditions];
    newConditions[index] = { ...newConditions[index], [field]: value };
    setRuleFormData(prev => ({ ...prev, conditions: newConditions }));
  };

  const handleAddCondition = () => {
    setRuleFormData(prev => ({
      ...prev,
      conditions: [...prev.conditions, { type: 'attribute', attributeId: '', operator: '==', value: '' }],
    }));
  };

  const handleRemoveCondition = (index) => {
    const newConditions = ruleFormData.conditions.filter((_, i) => i !== index);
    setRuleFormData(prev => ({ ...prev, conditions: newConditions }));
  };

  const handleActionChange = (index, field, value) => {
    const newActions = [...ruleFormData.actions];
    newActions[index] = { ...newActions[index], [field]: value };
    if (field === 'type') {
      if (value === 'ADD_COMPONENT' || value === 'REMOVE_COMPONENT') {
        newActions[index] = { ...newActions[index], quantity: (value === 'ADD_COMPONENT' ? 1 : undefined), unit: (value === 'ADD_COMPONENT' ? 'pcs' : undefined) };
      } else if (value === 'SET_QUANTITY') {
        newActions[index] = { ...newActions[index], quantity: 1, unit: 'pcs' };
      }
    }
    setRuleFormData(prev => ({ ...prev, actions: newActions }));
  };

  const handleAddAction = () => {
    setRuleFormData(prev => ({
      ...prev,
      actions: [...prev.actions, { type: 'ADD_COMPONENT', componentId: '', componentName: '', quantity: 1, unit: 'pcs' }],
    }));
  };

  const handleRemoveAction = (index) => {
    const newActions = ruleFormData.actions.filter((_, i) => i !== index);
    setRuleFormData(prev => ({ ...prev, actions: newActions }));
  };

  const validateRuleForm = useCallback(() => {
    let newErrors = {};
    if (!ruleFormData.name.trim()) newErrors.name = 'Rule Name is required.';
    if (!selectedProductId) newErrors.productId = 'A customizable product must be selected.';

    if (ruleFormData.conditions.length === 0) newErrors.conditions = 'At least one condition is required.';
    ruleFormData.conditions.forEach((cond, idx) => {
      if (!cond.attributeId) newErrors[`condition-${idx}-attributeId`] = 'Property is required.';
      if (!cond.operator) newErrors[`condition-${idx}-operator`] = 'Operator is required.';
      if (!cond.value.toString().trim()) newErrors[`condition-${idx}-value`] = 'Value is required.';
    });

    if (ruleFormData.actions.length === 0) newErrors.actions = 'At least one action is required.';
    ruleFormData.actions.forEach((action, idx) => {
      if (!action.type) newErrors[`action-${idx}-type`] = 'Action Type is required.';
      if (!action.componentId.trim()) newErrors[`action-${idx}-componentId`] = 'Component ID is required.';
      if (!action.componentName.trim()) newErrors[`action-${idx}-componentName`] = 'Component Name is required.';
      if (action.type === 'ADD_COMPONENT' || action.type === 'SET_QUANTITY') {
        if (!action.quantity || isNaN(parseFloat(action.quantity)) || parseFloat(action.quantity) <= 0) {
          newErrors[`action-${idx}-quantity`] = 'Quantity must be a positive number.';
        }
        if (!action.unit.trim()) {
          newErrors[`action-${idx}-unit`] = 'Unit is required.';
        }
      }
    });

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [ruleFormData, selectedProductId]);

  const handleSaveRule = async (e) => {
    e.preventDefault();
    if (!validateRuleForm()) return;

    setLoading(true);
    const ruleToSave = {
      ...ruleFormData,
      productId: effectiveProductId,
      priority: parseInt(ruleFormData.priority, 10) || 100,
      actions: ruleFormData.actions.map(mapActionToDB),
      id: editingRule ? editingRule.id : `RULE-${effectiveProductId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };

    try {
      if (editingRule) {
        await updateRuleMut.mutateAsync({ id: ruleToSave.id, data: ruleToSave });
      } else {
        await createRuleMut.mutateAsync(ruleToSave);
      }
      await refetchRules();
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save rule:', error);
      setFormErrors({ form: 'Failed to save rule. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRule = async (ruleId) => {
    if (!window.confirm('Decommission this operational logic rule?')) return;
    setLoading(true);
    try {
      await deleteRuleMut.mutateAsync(ruleId);
      await refetchRules();
    } catch (error) {
      console.error('Deletion failure:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!loading && (!boms || boms.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit">
        <div className="text-center max-w-md">
          <Workflow className="w-16 h-16 text-slate-300 mx-auto mb-6" />
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-4">No Logic Templates</h1>
          <p className="text-slate-500 font-medium">Initialize Bill of Materials (BOM) to implement dynamic manufacturing rules.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-purple-500 to-indigo-600 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <Workflow className="w-3 h-3 text-purple-500" />
              Logic Engine
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            BOM <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">Rules</span>
            <Workflow className="w-8 h-8 text-purple-600 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Define logic for your manufacturing process</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Product Selection */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-full h-full bg-purple-500/5 transition-opacity group-hover:opacity-100 opacity-0 pointer-events-none" />

            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-500" />
              Settings
            </h2>

            <Select
              label="Select BOM"
              name="selectedBOM"
              value={selectedProductId}
              onChange={handleProductSelectChange}
              options={(boms || []).map(b => ({ value: b.id || b.bom_id, label: b.name }))}
              placeholder="Pick a BOM"
              className="mb-6 rounded-2xl border-2"
              loading={bomsLoading}
            />

            <AnimatePresence mode="wait">
              {currentBOM ? (
                <motion.div
                  key={currentBOM.id || currentBOM.bom_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800"
                >
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Technical Summary</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed italic">
                    linked to product: {currentBOM.productName || currentBOM.product_name || 'Generic Asset'}
                  </p>
                </motion.div>
              ) : (
                <div className="text-center py-8">
                  <Activity className="w-10 h-10 text-slate-100 dark:text-slate-800 mx-auto mb-3" />
                  <p className="text-xs font-black uppercase tracking-widest text-slate-300">Select a BOM to see rules</p>
                </div>
              )}
            </AnimatePresence>
          </Card>
        </div>

        {/* Right Column: Rules List */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden relative">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center shadow-inner">
                  <GitBranch className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Rules List</h2>
                  <p className="text-slate-400 text-sm font-medium">Rules for {currentBOM?.name || 'Selected BOM'}</p>
                </div>
              </div>
              <Button
                onClick={() => handleOpenModal()}
                disabled={!selectedProductId}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 h-14 rounded-2xl shadow-xl shadow-purple-500/20 font-black uppercase tracking-widest text-xs group"
              >
                <PlusCircle className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                Add Rule
              </Button>
            </div>

            {loading ? (
              <div className="flex flex-col justify-center items-center py-24 space-y-4">
                <LoadingSpinner size="lg" />
                <p className="text-slate-500 font-medium animate-pulse">Loading Rules...</p>
              </div>
            ) : rules.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 dark:bg-slate-800/50 rounded-[4rem] border-4 border-dashed border-slate-100 dark:border-slate-800">
                <Workflow className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No Rules Found</p>
                <p className="text-slate-300 text-xs italic mt-2">Add a rule to automate your process.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {rules.map((rule, idx) => (
                  <motion.div
                    key={rule.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group bg-white dark:bg-slate-950 p-6 rounded-[2.5rem] border-2 border-slate-100 dark:border-slate-800 hover:border-purple-500/30 transition-all duration-300 shadow-sm hover:shadow-xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full -mr-12 -mt-12 blur-2xl" />

                    <div className="flex justify-between items-start gap-4 mb-6 relative z-10">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Lightbulb className="w-4 h-4 text-yellow-500" />
                          <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{rule.name}</h3>
                          <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-widest rounded-full ring-1 ${rule.status === 'Active'
                            ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20'
                            : 'bg-slate-500/10 text-slate-600 ring-slate-500/20'
                            }`}>
                            {rule.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-xl italic">
                          {rule.description || "No description provided."}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenModal(rule)}
                          className="w-10 h-10 p-0 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 hover:bg-white dark:hover:bg-slate-700 shadow-sm"
                        >
                          <Edit className="w-4 h-4 text-indigo-500" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDeleteRule(rule.id)}
                          className="w-10 h-10 p-0 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 hover:bg-rose-500 hover:text-white shadow-sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-[2rem] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 relative z-10">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                          <ClipboardCheck className="w-3.5 h-3.5 text-blue-500" />
                          Evaluation Criteria
                        </p>
                        <ul className="space-y-3">
                          {rule.conditions.map((cond, cIdx) => {
                            const attr = availableAttributes.find(a => a.id === cond.attributeId);
                            return (
                              <li key={cIdx} className="flex items-start gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                <span>
                                  If <span className="text-blue-600 dark:text-blue-400 px-1.5 py-0.5 bg-blue-500/5 rounded-md">{attr?.name || cond.attributeId}</span>
                                  <span className="mx-1.5 font-black uppercase text-[10px] opacity-40">{cond.operator.replace('_', ' ')}</span>
                                  <span className="text-slate-900 dark:text-white px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 rounded-md">"{cond.value}"</span>
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="border-l border-slate-200 dark:border-slate-800 pl-6 border-dashed">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                          <Zap className="w-3.5 h-3.5 text-purple-500" />
                          Actions
                        </p>
                        <ul className="space-y-3">
                          {rule.actions.map((dbAction, aIdx) => {
                            const action = mapActionToUI(dbAction);
                            return (
                              <li key={aIdx} className="flex items-start gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                                <span className="leading-relaxed">
                                  <span className="font-black uppercase text-[9px] text-purple-500 mr-2">{action.type.replace(/_/g, ' ')}</span>
                                  <span className="text-slate-900 dark:text-white font-black">{action.componentName}</span>
                                  {action.quantity && <span className="ml-2 text-[10px] opacity-50 px-2 py-0.5 bg-slate-800 rounded-full font-black">{action.quantity} {action.unit}</span>}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Rule Management Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl flex flex-col border border-white/20 overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600 shadow-inner">
                      <Workflow className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        {editingRule ? 'Edit Rule' : 'Create Rule'}
                      </p>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white">Rule Details</h3>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={handleCloseModal}
                    className="w-12 h-12 p-0 rounded-2xl bg-slate-50 dark:bg-slate-800 border-0 hover:bg-rose-50"
                  >
                    <XCircle className="w-6 h-6 text-slate-400 hover:text-rose-500 transition-colors" />
                  </Button>
                </div>

                <form onSubmit={handleSaveRule} className="space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    <div className="md:col-span-8">
                      <div className="space-y-2 mb-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Rule Name</label>
                        <p className="text-[11px] text-slate-400 italic">Give your rule a clear name.</p>
                      </div>
                      <Input
                        name="name"
                        value={ruleFormData.name}
                        onChange={handleRuleFormChange}
                        placeholder="e.g., Use Red Fabric"
                        required
                        error={formErrors.name}
                        className="rounded-2xl border-2 h-14"
                      />
                    </div>
                    <div className="md:col-span-4">
                      <div className="space-y-2 mb-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Priority</label>
                        <p className="text-[11px] text-slate-400 italic">Rules with lower numbers run first.</p>
                      </div>
                      <Input
                        name="priority"
                        type="number"
                        value={ruleFormData.priority}
                        onChange={handleRuleFormChange}
                        placeholder="100"
                        min="1"
                        className="rounded-2xl border-2 h-14 font-black text-center"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <div className="space-y-2 mb-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Description</label>
                        <p className="text-[11px] text-slate-400 italic">Explain what this rule does.</p>
                      </div>
                      <Input
                        name="description"
                        value={ruleFormData.description}
                        onChange={handleRuleFormChange}
                        placeholder="Describe the purpose of this rule..."
                        type="textarea"
                        className="rounded-3xl border-2 min-h-[140px]"
                      />
                    </div>
                    <div className="space-y-8">
                      <div>
                        <div className="space-y-2 mb-2">
                          <label className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Status</label>
                          <p className="text-[11px] text-slate-400 italic">Turn this rule on or off.</p>
                        </div>
                        <Select
                          name="status"
                          value={ruleFormData.status}
                          onChange={handleRuleFormChange}
                          options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]}
                          className="rounded-2xl border-2 h-14"
                        />
                      </div>
                      <div className="p-6 rounded-[2rem] bg-indigo-500/5 dark:bg-purple-500/5 border-2 border-indigo-500/10 dark:border-purple-500/10">
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-purple-400 mb-2 flex items-center gap-2">
                          <Info className="w-4 h-4" /> Tip
                        </p>
                        <p className="text-[12px] text-slate-500 font-bold italic leading-relaxed">
                          Rules run in order of their priority number. Smaller numbers run first.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Conditions Section */}
                  <div className="space-y-8">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                      <div className="space-y-1">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white flex items-center gap-2">
                          <ClipboardCheck className="w-5 h-5 text-blue-500" />
                          Conditions
                        </h3>
                        <p className="text-[11px] text-slate-400 italic">When should this rule apply?</p>
                      </div>
                      <Button type="button" variant="secondary" onClick={handleAddCondition} className="h-10 text-[10px] font-black uppercase tracking-widest px-6 rounded-xl bg-blue-500/10 text-blue-600 border-0 hover:bg-blue-500 hover:text-white transition-all">
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Add Condition
                      </Button>
                    </div>

                    {formErrors.conditions && <p className="text-red-500 text-[11px] font-bold px-4">{formErrors.conditions}</p>}

                    <div className="space-y-6">
                      {ruleFormData.conditions.map((cond, index) => (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          key={index}
                          className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end p-8 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800/40 border-2 border-slate-100 dark:border-slate-800 relative group"
                        >
                          <div className="md:col-span-4">
                            <Select
                              label="Property"
                              name="attributeId"
                              value={cond.attributeId}
                              onChange={(e) => handleConditionChange(index, 'attributeId', e.target.value)}
                              options={availableAttributes.map(attr => ({ value: attr.id, label: attr.name }))}
                              placeholder="Select Property"
                              required
                              error={formErrors[`condition-${index}-attributeId`]}
                              className="rounded-xl border-2"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <Select
                              label="Operator"
                              name="operator"
                              value={cond.operator}
                              onChange={(e) => handleConditionChange(index, 'operator', e.target.value)}
                              options={[
                                { value: '==', label: 'IS (==)' },
                                { value: '!=', label: 'IS NOT (!=)' },
                                { value: '>', label: 'GREATER (>)' },
                                { value: '<', label: 'LESS (<)' },
                                { value: '>=', label: 'GREATER OR EQ (>=)' },
                                { value: '<=', label: 'LESS OR EQ (<=)' },
                                { value: 'contains', label: 'CONTAINS' }
                              ]}
                              required
                              error={formErrors[`condition-${index}-operator`]}
                              className="rounded-xl border-2"
                            />
                          </div>
                          <div className="md:col-span-4">
                            {(() => {
                              const selectedAttr = availableAttributes.find(a => a.id === cond.attributeId);
                              if (selectedAttr && selectedAttr.type === 'select') {
                                return (
                                  <Select
                                    label="Value"
                                    name="value"
                                    value={cond.value}
                                    onChange={(e) => handleConditionChange(index, 'value', e.target.value)}
                                    options={(selectedAttr.options || []).map(opt => ({ value: opt, label: opt }))}
                                    required
                                    error={formErrors[`condition-${index}-value`]}
                                    className="rounded-xl border-2 font-bold"
                                  />
                                );
                              } else if (selectedAttr && (selectedAttr.type === 'number' || selectedAttr.type === 'range')) {
                                return (
                                  <Input
                                    label={`Value (${selectedAttr.unit || 'No Unit'})`}
                                    name="value"
                                    type="number"
                                    value={cond.value}
                                    onChange={(e) => handleConditionChange(index, 'value', e.target.value)}
                                    placeholder={`${selectedAttr.min} to ${selectedAttr.max}`}
                                    required
                                    error={formErrors[`condition-${index}-value`]}
                                    className="rounded-xl border-2 font-bold"
                                  />
                                );
                              }
                              return (
                                <Input
                                  label="Value"
                                  name="value"
                                  value={cond.value}
                                  onChange={(e) => handleConditionChange(index, 'value', e.target.value)}
                                  placeholder="Enter value"
                                  required
                                  error={formErrors[`condition-${index}-value`]}
                                  className="rounded-xl border-2 font-bold"
                                />
                              );
                            })()}
                          </div>
                          <div className="md:col-span-1 flex justify-center pb-2">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveCondition(index)}
                              className="w-11 h-11 p-0 rounded-2xl bg-rose-500/10 text-rose-500 shadow-sm opacity-40 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                            >
                              <Trash2 className="w-5 h-5" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Actions Section */}
                  <div className="space-y-8">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                      <div className="space-y-1">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white flex items-center gap-2">
                          <Zap className="w-5 h-5 text-purple-500" />
                          Actions
                        </h3>
                        <p className="text-[11px] text-slate-400 italic">What should happen when the conditions are met?</p>
                      </div>
                      <Button type="button" variant="secondary" onClick={handleAddAction} className="h-10 text-[10px] font-black uppercase tracking-widest px-6 rounded-xl bg-purple-500/10 text-purple-600 border-0 hover:bg-purple-500 hover:text-white transition-all">
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Add Action
                      </Button>
                    </div>

                    {formErrors.actions && <p className="text-red-500 text-[11px] font-bold px-4">{formErrors.actions}</p>}

                    <div className="space-y-8">
                      {ruleFormData.actions.map((action, index) => (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          key={index}
                          className="p-8 rounded-[3rem] bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-100 dark:border-slate-800 relative group"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="md:col-span-1">
                              <Select
                                label="Action"
                                name="type"
                                value={action.type}
                                onChange={(e) => handleActionChange(index, 'type', e.target.value)}
                                options={[
                                  { value: 'ADD_COMPONENT', label: 'ADD' },
                                  { value: 'REMOVE_COMPONENT', label: 'REMOVE' },
                                  { value: 'SET_QUANTITY', label: 'SET QTY' },
                                ]}
                                required
                                error={formErrors[`action-${index}-type`]}
                                className="rounded-xl border-2 font-black"
                              />
                            </div>
                            <div className="md:col-span-1">
                              <Input
                                label="Component ID"
                                name="componentId"
                                value={action.componentId}
                                onChange={(e) => handleActionChange(index, 'componentId', e.target.value)}
                                placeholder="ID"
                                required
                                error={formErrors[`action-${index}-componentId`]}
                                className="rounded-xl border-2"
                              />
                            </div>
                            <div className="md:col-span-1">
                              <Input
                                label="Description"
                                name="componentName"
                                value={action.componentName}
                                onChange={(e) => handleActionChange(index, 'componentName', e.target.value)}
                                placeholder="e.g. Red Thread"
                                required
                                error={formErrors[`action-${index}-componentName`]}
                                className="rounded-xl border-2 font-bold"
                              />
                            </div>
                          </div>

                          {(action.type === 'ADD_COMPONENT' || action.type === 'SET_QUANTITY') && (
                            <div className="grid grid-cols-2 gap-8 bg-white dark:bg-slate-950 p-6 rounded-3xl border-2 border-slate-100 dark:border-slate-800 border-dashed">
                              <Input
                                label="Quantity"
                                name="quantity"
                                type="number"
                                value={action.quantity}
                                onChange={(e) => handleActionChange(index, 'quantity', e.target.value)}
                                placeholder="1"
                                required
                                error={formErrors[`action-${index}-quantity`]}
                                className="rounded-xl border-2 h-12"
                              />
                              <Input
                                label="Unit"
                                name="unit"
                                value={action.unit}
                                onChange={(e) => handleActionChange(index, 'unit', e.target.value)}
                                placeholder="pcs"
                                required
                                error={formErrors[`action-${index}-unit`]}
                                className="rounded-xl border-2 h-12 font-bold"
                              />
                            </div>
                          )}

                          <div className="absolute top-6 right-6">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveAction(index)}
                              className="w-11 h-11 p-0 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 border-0 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                            >
                              <Trash2 className="w-5 h-5" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {formErrors.form && <p className="text-red-500 text-center font-bold text-[12px] p-4 bg-red-500/10 rounded-2xl">{formErrors.form}</p>}

                  <div className="flex items-center justify-end gap-4 pt-10 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleCloseModal}
                      disabled={loading}
                      className="h-14 px-8 rounded-2xl font-bold border-2"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || createRuleMut.isPending || updateRuleMut.isPending}
                      className="h-14 px-16 rounded-2xl bg-slate-900 dark:bg-purple-600 text-white font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-purple-500/30 hover:scale-105 transition-transform"
                    >
                      {loading || createRuleMut.isPending || updateRuleMut.isPending ? <LoadingSpinner size="sm" /> : <Save className="w-5 h-5 mr-3" />}
                      {editingRule ? 'Save Changes' : 'Create Rule'}
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DynamicBOMRulesPage;