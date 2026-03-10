import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusCircle, Save, XCircle, FileText, Package,
  Info, DollarSign, Calendar, User, CheckCircle,
  Trash2, Wrench, Sparkles, ShieldCheck, Layers,
  ChevronRight, ArrowLeft, RefreshCcw, Hash, Activity
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useCreateBom, useUpdateBom, useBom, useBOMInfo } from '../hooks/useBoms';

const bomStatusOptions = [
  { value: 'Draft', label: 'Draft' },
  { value: 'Under Revision', label: 'Under Revision' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Obsolete', label: 'Obsolete' },
];

const BOMFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEditMode = !!id;

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const productIdFromQuery = searchParams.get('productId');

  const { data: infoData, isLoading: infoLoading } = useBOMInfo();
  const info = infoData?.data || infoData || {};

  const products = info.products || [];
  const productOptions = products.map(p => ({
    value: p.id || p.product_id,
    label: `${p.name} (${p.sku})`
  }));

  const [formData, setFormData] = useState({
    name: '',
    productId: '',
    productCode: '',
    version: '1.0',
    status: 'Draft',
    components: [],
    creationDate: '',
    lastModifiedDate: '',
    createdBy: '',
    approvedBy: null,
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { data: bomData, isLoading: bomLoading } = useBom(id);
  const createMut = useCreateBom();
  const updateMut = useUpdateBom();

  const rawMaterialsArray = info.rawMaterials || [];

  const suppliersList = useMemo(() => {
    const suppliersRaw = info.suppliers || [];
    return suppliersRaw.map((sup) => ({
      value: sup.id || sup.supplier_id || String(sup),
      label: sup.name || String(sup),
    }));
  }, [info.suppliers]);

  const calculateEstimatedCost = useCallback((components) => {
    return components.reduce((total, comp) => {
      const quantity = parseFloat(comp.quantity);
      const cost = parseFloat(comp.cost);
      if (!isNaN(quantity) && !isNaN(cost)) {
        return total + (quantity * cost);
      }
      return total;
    }, 0);
  }, []);

  const formatISODate = (val) => {
    if (!val) return '';
    try {
      const d = new Date(val);
      if (isNaN(d)) return String(val);
      return d.toISOString().split('T')[0];
    } catch (e) {
      return String(val);
    }
  };

  const normalizeComponent = (c) => {
    if (!c) return { id: `COMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name: '', partNumber: '', supplier: '', quantity: 1, unit: 'pcs', cost: 0 };
    return {
      id: c.id || c.component_id || `COMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: (c.name || c.component_name || c.material_name || c.raw_material_name || (c.meta && (c.meta.raw_material_name || c.meta.material_name)) || '').toString().trim(),
      partNumber: (c.partNumber || c.part_number || c.part || c.sku || (c.meta && c.meta.part_number) || '').toString().trim(),
      supplier: c.supplier || c.manufacturer || c.supplier_name || c.supplier_id || '',
      quantity: (c.quantity ?? c.qty ?? c.amount) ?? 1,
      unit: c.unit || c.uom || 'pcs',
      cost: (c.cost ?? c.cost_price ?? c.costPrice ?? c.price) ?? 0,
      rawMaterialId: c.rawMaterialId || c.raw_material_id || c.material_id || (c.meta && (c.meta.raw_material_id || c.meta.material_id || c.meta.rawMaterialId)) || undefined,
    };
  };

  useEffect(() => {
    if (isEditMode) {
      if (bomData && (bomData.data || bomData)) {
        const raw = bomData.data ? bomData.data : bomData;
        let incoming = [];
        if (Array.isArray(raw.components)) incoming = raw.components;
        else if (raw.components && typeof raw.components === 'object') incoming = Object.values(raw.components);
        else if (Array.isArray(raw.items)) incoming = raw.items;
        else if (raw.items && typeof raw.items === 'object') incoming = Object.values(raw.items);
        const components = incoming.map(normalizeComponent);

        let displayVersion = raw.version || '1.0';
        const verNum = parseFloat(raw.version);
        if (!isNaN(verNum)) {
          displayVersion = String((verNum + 1).toFixed(String(raw.version).includes('.') ? 1 : 0));
        }

        setFormData({
          name: raw.name || '',
          productId: raw.productId || raw.product_id || '',
          productCode: raw.productCode || raw.product_code || '',
          version: displayVersion,
          status: raw.status || 'Draft',
          components: components,
          creationDate: formatISODate(raw.creationDate || raw.creation_date || ''),
          lastModifiedDate: formatISODate(raw.lastModifiedDate || raw.last_modified_date || ''),
          createdBy: raw.createdBy || raw.created_by || 'Current User',
          approvedBy: raw.approvedBy || raw.approved_by || null,
        });
      }
    } else {
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        creationDate: today,
        lastModifiedDate: today,
        createdBy: 'Current User',
        productId: productIdFromQuery || prev.productId,
      }));

      if (productIdFromQuery && products.length > 0) {
        const product = products.find(p => (p.id || p.product_id) === productIdFromQuery);
        if (product) {
          setFormData(prev => ({
            ...prev,
            productCode: product.sku
          }));
        }
      }
    }
  }, [isEditMode, bomData, id, productIdFromQuery, products]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleProductChange = (e) => {
    const productId = e.target.value;
    const product = products.find(p => (p.id || p.product_id) === productId);
    setFormData(prev => ({
      ...prev,
      productId,
      productCode: product ? product.sku : ''
    }));
    setErrors(prev => ({ ...prev, productCode: '' }));
  };

  const handleComponentChange = (index, e) => {
    const { name, value } = e.target;
    const newComponents = [...formData.components];
    newComponents[index] = { ...newComponents[index], [name]: value };
    setFormData(prev => ({ ...prev, components: newComponents }));
  };

  const handleSelectRawMaterial = (index, materialId) => {
    let resolvedValue = materialId;
    if (materialId && typeof materialId === 'object') {
      if (materialId.target && materialId.target.value !== undefined) resolvedValue = materialId.target.value;
      else if (materialId.value !== undefined) resolvedValue = materialId.value;
      else if (materialId.raw_material_id || materialId.id || materialId.name) resolvedValue = materialId;
    }

    let material = null;
    if (resolvedValue && typeof resolvedValue === 'object') {
      material = resolvedValue;
    } else if (resolvedValue) {
      material = rawMaterialsArray.find(r => (r.id || r.raw_material_id || r.rawMaterialId || r.material_id) === resolvedValue || (r.part_number || r.partNumber || r.sku) === resolvedValue);
    }

    const newComponents = [...formData.components];
    const existing = newComponents[index] || {};
    newComponents[index] = {
      ...existing,
      name: material?.name || material?.material_name || material?.raw_material_name || existing.name || '',
      partNumber: material?.id || material?.raw_material_id || material?.part_number || material?.partNumber || material?.sku || existing.partNumber || '',
      supplier: material?.supplier || material?.manufacturer || existing.supplier || '',
      unit: material?.uom || material?.unit || existing.unit || '',
      cost: (material?.cost ?? material?.cost_price ?? material?.costPrice ?? material?.price) ?? existing.cost ?? 0,
      rawMaterialId: material?.id || material?.raw_material_id || material?.rawMaterialId || material?.material_id || (typeof resolvedValue === 'string' ? resolvedValue : undefined),
    };
    setFormData(prev => ({ ...prev, components: newComponents }));
  };

  const handleAddComponent = () => {
    setFormData(prev => ({
      ...prev,
      components: [
        ...prev.components,
        { id: `COMP-${Date.now()}`, name: '', partNumber: '', supplier: '', quantity: 1, unit: 'pcs', cost: 0 },
      ],
    }));
  };

  const handleRemoveComponent = (index) => {
    const newComponents = formData.components.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, components: newComponents }));
  };

  const validateForm = useCallback(() => {
    let newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'BOM Name is required.';
    // productCode is derived from productId now
    if (!formData.productId) newErrors.productId = 'Product link is required.';
    if (!formData.version.trim()) newErrors.version = 'Version is required.';
    if (formData.components.length === 0) newErrors.components = 'At least one component is required.';

    formData.components.forEach((comp, index) => {
      if (!comp.name.trim()) newErrors[`component-${index}-name`] = 'Component Name is required.';
      if (!comp.quantity || isNaN(parseFloat(comp.quantity)) || parseFloat(comp.quantity) <= 0) {
        newErrors[`component-${index}-quantity`] = 'Quantity must be a positive number.';
      }
      if (!comp.unit.trim()) newErrors[`component-${index}-unit`] = 'Unit is required.';
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setErrors({});
    setSubmitSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    const currentDateTime = new Date().toISOString().split('T')[0];
    const estimatedCost = calculateEstimatedCost(formData.components);
    const componentCount = formData.components.length;

    const bomToSave = {
      ...formData,
      components: formData.components.map(c => ({
        ...c,
        manufacturer: c.supplier || c.manufacturer, // Map supplier back to manufacturer for backend
        raw_material_id: c.rawMaterialId || c.raw_material_id // Ensure snake_case key is present
      })),
      lastModifiedDate: currentDateTime,
      estimated_cost: estimatedCost,
      component_count: componentCount,
      id: isEditMode ? id : `BOM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      approvedBy: formData.status === 'Approved' ? (formData.approvedBy || 'System Auto-Approved') : null,
    };

    try {
      if (isEditMode) {
        updateMut.mutate({ id, data: bomToSave }, {
          onSuccess: () => {
            setSubmitSuccess(true);
            alert('Architecture updated successfully!');
            navigate(`/product/bom/${bomToSave.id}`);
          },
          onError: (err) => {
            setErrors({ form: 'Failed to update Architecture state.' });
          },
          onSettled: () => setLoading(false),
        });
      } else {
        createMut.mutate(bomToSave, {
          onSuccess: () => {
            setSubmitSuccess(true);
            alert('New Architecture forged successfully!');
            navigate('/product/bom');
          },
          onError: (err) => {
            setErrors({ form: 'Failed to forge Architecture.' });
          },
          onSettled: () => setLoading(false),
        });
      }
    } catch (err) {
      setErrors({ form: 'Failed to save BOM. Please try again.' });
      setLoading(false);
    }
  }, [formData, id, isEditMode, navigate, validateForm, calculateEstimatedCost, createMut, updateMut]);

  const currentEstimatedCost = useMemo(() => calculateEstimatedCost(formData.components), [formData.components, calculateEstimatedCost]);

  if ((loading || bomLoading) && isEditMode) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh] space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-slate-500 animate-pulse font-medium">Loading BOM Details...</p>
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
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full" />
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/product/bom')}
              className="p-2 h-auto hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Button>
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <Wrench className="w-3 h-3 text-indigo-500" />
              BOM Creator
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            {isEditMode ? 'Edit BOM' : 'Create New BOM'}
            <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3"
        >
          <Button
            onClick={() => navigate('/product/bom')}
            variant="secondary"
            className="h-12 rounded-xl px-6 border-2 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || formData.status === 'Approved'}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/20 px-8 h-12 rounded-xl group transition-all duration-300 font-black uppercase tracking-widest text-xs"
          >
            {loading ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4 mr-2" />}
            Save BOM
          </Button>
        </motion.div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Sidebar: Identity & Meta */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-2xl" />

            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase tracking-widest">BOM Information</h3>
              </div>

              <div className="space-y-6">
                <Input
                  label="BOM Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Quantum Core Rev B"
                  required
                  error={errors.name}
                  readOnly={formData.status === 'Approved'}
                  className="rounded-2xl border-2"
                />

                <Select
                  label="Linked Product"
                  name="productId"
                  value={formData.productId || ''}
                  onChange={handleProductChange}
                  options={[{ value: '', label: 'Select Product' }, ...productOptions]}
                  required
                  error={errors.productId}
                  disabled={isEditMode && formData.status === 'Approved'}
                  className="rounded-2xl border-2"
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Sequence Version"
                    name="version"
                    value={formData.version}
                    onChange={handleInputChange}
                    required
                    error={errors.version}
                    readOnly={formData.status === 'Approved'}
                    className="rounded-2xl border-2"
                  />
                  <Select
                    label="Registry Status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    options={bomStatusOptions}
                    disabled={isEditMode && formData.status === 'Approved'}
                    className="rounded-2xl border-2"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 rounded-[2.55rem] bg-slate-900 border-0 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">Estimated Production Cost</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black text-white tracking-tighter">${currentEstimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  <span className="text-indigo-500 font-bold text-sm">EST</span>
                </div>
              </div>
              <div className="w-16 h-16 rounded-[1.5rem] bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-500">
                <DollarSign className="w-8 h-8 text-emerald-400" />
              </div>
            </div>
          </Card>

          {isEditMode && (
            <Card className="p-8 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4" /> BOM Details
              </h4>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Created On</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formData.creationDate}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Last Updated</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formData.lastModifiedDate}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Created By</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formData.createdBy}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Total Parts</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formData.components.length}</p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right Panel: Nodes Configuration */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Parts & Materials</h2>
                <p className="text-slate-500 text-sm font-medium">List of materials and their costs</p>
              </div>
              <Button
                type="button"
                onClick={handleAddComponent}
                disabled={formData.status === 'Approved'}
                className="bg-slate-900 dark:bg-slate-800 text-white hover:bg-black px-8 py-4 rounded-2xl group transition-all duration-300 shadow-xl"
              >
                <PlusCircle className="w-5 h-5 mr-3 group-hover:rotate-90 transition-transform duration-300" />
                Add Part
              </Button>
            </div>

            <div className="space-y-8">
              <AnimatePresence mode="popLayout">
                {formData.components.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-700"
                  >
                    <Layers className="w-20 h-20 text-slate-200 dark:text-slate-700 mx-auto mb-6" />
                    <h3 className="text-xl font-bold dark:text-white">BOM is Empty</h3>
                    <p className="text-slate-500 max-w-xs mx-auto mb-8 font-medium">Add materials to build this product's structure.</p>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleAddComponent}
                      className="rounded-2xl border-2 py-4 px-10 font-black uppercase tracking-widest text-xs"
                    >
                      Add First Part
                    </Button>
                  </motion.div>
                ) : (
                  formData.components.map((component, index) => (
                    <motion.div
                      key={component.id || index}
                      initial={{ opacity: 0, scale: 0.98, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group p-8 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800/40 border-2 border-transparent hover:border-indigo-500/20 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 relative"
                    >
                      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          type="button"
                          onClick={() => handleRemoveComponent(index)}
                          disabled={formData.status === 'Approved'}
                          className="w-12 h-12 rounded-2xl border-2 border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-all p-0 flex items-center justify-center bg-white dark:bg-slate-900"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
                        <div className="md:col-span-5 space-y-3">
                          <div className="flex items-center gap-2 px-1">
                            <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-600 text-[10px] font-black flex items-center justify-center font-mono">#{String(index + 1).padStart(2, '0')}</span>
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Part / Material</span>
                          </div>
                          {(() => {
                            const selectedObj = rawMaterialsArray.find(r => {
                              const rawId = r.id || r.raw_material_id || r.rawMaterialId || r.material_id;
                              if (component.rawMaterialId && rawId) {
                                if (String(rawId) === String(component.rawMaterialId)) return true;
                              }
                              if (component.partNumber && (r.part_number || r.partNumber || r.sku)) {
                                if (String((r.part_number || r.partNumber || r.sku)).trim().toLowerCase() === String(component.partNumber).trim().toLowerCase()) return true;
                              }
                              if (component.name && (r.name || r.material_name || r.raw_material_name || r.rawMaterialName)) {
                                if (String((r.name || r.material_name || r.raw_material_name || r.rawMaterialName)).trim().toLowerCase() === String(component.name).trim().toLowerCase()) return true;
                              }
                              if (component.rawMaterialId && r.id && String(r.id) === String(component.rawMaterialId)) return true;
                              return false;
                            }) || null;

                            const options = [{ value: '', label: 'Select raw material' }, ...rawMaterialsArray.map(r => ({ value: String(r.id || r.raw_material_id || r.rawMaterialId || r.material_id || ''), label: `${r.name} (${r.id || r.raw_material_id || ''})` }))];
                            const selectedId = selectedObj ? String(selectedObj.id || selectedObj.raw_material_id || selectedObj.rawMaterialId || selectedObj.material_id || '') : '';
                            const atp = selectedObj?.atp != null ? parseFloat(selectedObj.atp) : (selectedObj?.free_stock != null ? parseFloat(selectedObj.free_stock) : null);
                            const totalReserved = selectedObj?.total_reserved != null ? parseFloat(selectedObj.total_reserved) : null;
                            const qty = parseFloat(component.quantity || 1);

                            return (
                              <div className="space-y-2">
                                <Select
                                  value={selectedId}
                                  onChange={(v) => handleSelectRawMaterial(index, v)}
                                  options={options}
                                  required
                                  error={errors[`component-${index}-name`]}
                                  disabled={formData.status === 'Approved' || infoLoading}
                                  className="rounded-2xl border-2 h-14"
                                />
                                {atp !== null && (
                                  <div className="flex items-center gap-2 px-1">
                                    <div className={`w-1.5 h-1.5 rounded-full ${atp >= qty ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]'}`} />
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${atp >= qty ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                      {atp >= qty ? `${atp} ${selectedObj.uom || ''} ATP (${totalReserved || 0} RSV)` : `Low ATP: ${atp} ${selectedObj.uom || ''}`}
                                    </span>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>

                        <div className="md:col-span-3">
                          <Input
                            label="Quantity"
                            name="quantity"
                            type="number"
                            value={component.quantity}
                            onChange={(e) => handleComponentChange(index, e)}
                            required
                            error={errors[`component-${index}-quantity`]}
                            readOnly={formData.status === 'Approved'}
                            className="rounded-2xl border-2 h-14"
                          />
                        </div>

                        <div className="md:col-span-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Unit</p>
                              <div className="h-14 flex items-center px-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 text-sm font-black text-slate-500">
                                {component.unit || '---'}
                              </div>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Part Cost</p>
                              <div className="h-14 flex items-center px-4 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/10 text-emerald-600 font-black tracking-tighter">
                                ${component.cost ? parseFloat(component.cost).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-6 border-t-2 border-slate-100 dark:border-slate-800 grid grid-cols-2 md:grid-cols-3 gap-8">
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-1">Part Number</span>
                          <span className="text-sm font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                            <Hash className="w-3 h-3 text-indigo-500" />
                            {component.partNumber || '---'}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-1">Supplier</span>
                          <span className="text-sm font-bold text-slate-600 dark:text-slate-300 truncate">{component.supplier || '---'}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {formData.components.length > 0 && (
              <div className="mt-12 pt-8 border-t-2 border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-10">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">BOM Summary</span>
                    <span className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Materials Ready</span>
                  </div>
                  <div className="w-[1px] h-12 bg-slate-100 dark:bg-slate-800" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Total Material Cost</span>
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tighter">${currentEstimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading || formData.status === 'Approved'}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl shadow-indigo-500/30 px-12 py-6 rounded-[2rem] font-black uppercase tracking-widest text-xs h-auto w-full md:w-auto"
                >
                  Save Changes
                </Button>
              </div>
            )}
          </Card>
        </div>
      </form>
    </div>
  );
};

export default BOMFormPage;
