// pages/InventoryManagement/RawMaterialMovementPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  ArrowDownCircle, ArrowUpCircle, XCircle, RefreshCw, Clipboard, Calendar,
  Hash, Factory, Landmark, BookOpen, MapPin, Package,
  Info, ChevronsRightLeft, PlusCircle, MinusCircle, User, Save,
  AlertTriangle, Database, Zap, Activity
} from 'lucide-react';
import { useRawMaterialLookups, useRecordMovement, useRawMaterialMovement, useUpdateMovement } from '../hooks/useRawMaterialMovements';

const RawMaterialMovementPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditingMovement = !!id;

  const [formData, setFormData] = useState({
    rawMaterialId: '',
    movementType: '',
    quantity: '',
    movementDate: new Date().toISOString().split('T')[0],
    notes: '',
    sourceDocument: '',
    supplier: '',
    destinationDocument: '',
    departmentOrProject: '',
    fromLocation: '',
    toLocation: '',
    adjustmentReason: '',
    adjustmentType: '',
    responsiblePerson: '',
    unitCost: '',
    expiryDate: '',
    isCash: false
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', type: '' });

  const { data: lookups, isLoading: lookupsLoading } = useRawMaterialLookups();
  const rawMaterials = lookups?.rawMaterials ?? [];
  const suppliersFromLookups = lookups?.suppliers ?? [];
  const locationsFromLookups = lookups?.locations ?? [];

  const recordMutation = useRecordMovement();
  const updateMutation = useUpdateMovement();

  const getName = (item) => item?.name ?? item?.material_name ?? item?.title ?? String(item?.raw_material_id ?? item?.id ?? '');

  const selectedRawMaterial = rawMaterials.find(rm => (rm.id ?? rm.raw_material_id ?? rm.rawMaterialId) === formData.rawMaterialId);
  const uomForSelectedMaterial = selectedRawMaterial ? (selectedRawMaterial.uom ?? selectedRawMaterial.unit_of_measure ?? selectedRawMaterial.unit ?? '') : '';

  const movementTypes = [
    { value: 'Inbound', label: 'INBOUND (GOODS RECEIPT)', icon: <ArrowDownCircle className="w-4 h-4 text-emerald-500" /> },
    { value: 'Outbound', label: 'OUTBOUND (GOODS ISSUE)', icon: <ArrowUpCircle className="w-4 h-4 text-rose-500" /> },
    { value: 'Transfer', label: 'TRANSFER (LOCATION CHANGE)', icon: <ChevronsRightLeft className="w-4 h-4 text-blue-500" /> },
    { value: 'Adjustment', label: 'ADJUSTMENT (CORRECTION)', icon: <RefreshCw className="w-4 h-4 text-amber-500" /> }
  ];

  const adjustmentTypes = [
    { value: 'Increase', label: 'INCREASE STOCK', icon: <PlusCircle className="w-4 h-4 text-emerald-500" /> },
    { value: 'Decrease', label: 'DECREASE STOCK', icon: <MinusCircle className="w-4 h-4 text-rose-500" /> }
  ];

  const adjustmentReasons = [
    { value: 'Damage', label: 'DAMAGE' },
    { value: 'Loss', label: 'LOSS' },
    { value: 'Cycle Count Correction', label: 'CYCLE COUNT CORRECTION' },
    { value: 'Theft', label: 'THEFT' },
    { value: 'Other', label: 'OTHER' }
  ];

  const rawMaterialOptions = rawMaterials.map(rm => {
    const id = String(rm.raw_material_id ?? rm.id ?? rm.rm_id ?? rm.rawMaterialId ?? rm.value ?? rm.name ?? '');
    const name = getName(rm);
    const stock = rm.current_stock ?? rm.currentStock ?? 0;
    const uom = rm.uom ?? rm.unit_of_measure ?? rm.unit ?? '';
    return { value: id, label: `${name} (${id}) - BALANCE: ${stock} ${uom}` };
  });

  const suppliers = suppliersFromLookups.filter(Boolean).map(s => {
    const id = String(s?.id ?? s?.supplier_id ?? s?.supplierId ?? s?.name ?? s?.supplier_name ?? s);
    const label = s?.name ?? s?.supplier_name ?? s?.supplier ?? s;
    return { value: id, label: String(label).toUpperCase() };
  });

  const locations = useMemo(() => (
    (locationsFromLookups || []).filter(Boolean).map(l => {
      const id = String(l?.id ?? l?.location_id ?? l?.locationId ?? l?.name ?? l?.location ?? l?.location_name ?? l);
      const label = l?.name ?? l?.location_name ?? l?.location ?? l;
      return { value: id, label: String(label).toUpperCase() };
    })
  ), [locationsFromLookups]);

  const filteredFromLocations = useMemo(() => locations.filter(l => String(l.value) !== String(formData.toLocation)), [locations, formData.toLocation]);
  const filteredToLocations = useMemo(() => locations.filter(l => String(l.value) !== String(formData.fromLocation)), [locations, formData.fromLocation]);

  const { data: movementData, isLoading: movementLoading } = useRawMaterialMovement(id);

  useEffect(() => {
    if (!isEditingMovement || movementLoading) return;

    const mv = movementData?.data ?? movementData ?? null;
    if (!mv) {
      setModalContent({ title: 'RECORD BREACH', message: `Flux trace ${id} is inaccessible.`, type: 'error' });
      setModalOpen(true);
      setTimeout(() => navigate('/inventory/raw-materials/movements'), 1200);
      return;
    }

    const mapLocationToValue = (loc) => {
      if (!loc) return '';
      const found = locations.find(l => String(l.value) === String(loc) || String(l.label) === String(loc));
      return found ? found.value : loc;
    };

    const mapped = {
      rawMaterialId: mv.raw_material_id ?? mv.rawMaterialId ?? mv.raw_material ?? mv.rawMaterial ?? '',
      movementType: mv.movement_type ?? mv.movementType ?? mv.type ?? '',
      quantity: mv.quantity ?? mv.qty ?? '',
      movementDate: (mv.movement_date ?? mv.movementDate ?? mv.date ?? mv.created_at) ? (new Date(mv.movement_date ?? mv.movementDate ?? mv.date ?? mv.created_at).toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
      notes: mv.notes ?? mv.comment ?? mv.note ?? '',
      sourceDocument: mv.source_document ?? mv.sourceDocument ?? '',
      supplier: mv.supplier ?? mv.supplier_id ?? '',
      destinationDocument: mv.destination_document ?? mv.destinationDocument ?? '',
      departmentOrProject: mv.department_or_project ?? mv.departmentOrProject ?? '',
      fromLocation: mapLocationToValue(mv.from_location ?? mv.fromLocation ?? mv.source ?? ''),
      toLocation: mapLocationToValue(mv.to_location ?? mv.toLocation ?? mv.destination ?? ''),
      adjustmentReason: mv.adjustment_reason ?? mv.adjustmentReason ?? '',
      adjustmentType: mv.adjustment_type ?? mv.adjustmentType ?? '',
      responsiblePerson: mv.responsible_person ?? mv.responsiblePerson ?? ''
    };

    setFormData(prev => ({ ...prev, ...mapped }));
  }, [id, isEditingMovement, movementData, movementLoading, navigate, locations]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (name === 'movementType') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        sourceDocument: '', supplier: '',
        destinationDocument: '', departmentOrProject: '',
        fromLocation: '', toLocation: '',
        adjustmentReason: '', adjustmentType: ''
      }));
      setErrors({});
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? parseFloat(value) : value
      }));
    }
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.rawMaterialId) newErrors.rawMaterialId = 'Subject identifier required.';
    if (!formData.movementType) newErrors.movementType = 'Flux vector type required.';
    if (formData.quantity === '' || isNaN(formData.quantity) || parseFloat(formData.quantity) <= 0) newErrors.quantity = 'Scalar quantity must be positive.';
    if (!formData.movementDate) newErrors.movementDate = 'Temporal mark required.';
    if (!formData.responsiblePerson.trim()) newErrors.responsiblePerson = 'Authority identifier required.';

    switch (formData.movementType) {
      case 'Inbound':
        if (!formData.unitCost || isNaN(formData.unitCost) || parseFloat(formData.unitCost) <= 0) newErrors.unitCost = 'Valuation required for registry.';
        if (!formData.sourceDocument.trim()) newErrors.sourceDocument = 'Source document required.';
        if (!formData.toLocation) newErrors.toLocation = 'Target hub required.';
        break;
      case 'Outbound':
        if (!formData.destinationDocument.trim()) newErrors.destinationDocument = 'Target document required.';
        if (!formData.departmentOrProject.trim()) newErrors.departmentOrProject = 'Target node required.';
        if (!formData.fromLocation) newErrors.fromLocation = 'Origin hub required.';
        break;
      case 'Transfer':
        if (!formData.fromLocation) newErrors.fromLocation = 'Origin hub required.';
        if (!formData.toLocation) newErrors.toLocation = 'Target hub required.';
        if (formData.fromLocation === formData.toLocation) newErrors.toLocation = 'Circular flux detected (Mirror location).';
        break;
      case 'Adjustment':
        if (formData.adjustmentType === 'Increase' && (!formData.unitCost || parseFloat(formData.unitCost) <= 0)) newErrors.unitCost = 'Valuation required for increase.';
        if (!formData.adjustmentType) newErrors.adjustmentType = 'Adjustment polarity required.';
        if (!formData.adjustmentReason) newErrors.adjustmentReason = 'Logic assertion required.';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      setModalContent({ title: 'VALIDATION DENIED', message: 'Correct signal discrepancies before initiation.', type: 'error' });
      setModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const resolveLocationName = (val) => {
        if (!val) return null;
        const found = locations.find(l => String(l.value) === String(val));
        return found ? found.label : val;
      };

      const fromLocationName = (formData.movementType === 'Outbound' || formData.movementType === 'Transfer') ? resolveLocationName(formData.fromLocation) : null;
      const toLocationName = (formData.movementType === 'Inbound' || formData.movementType === 'Transfer') ? resolveLocationName(formData.toLocation) : null;

      const dataToSubmit = {
        rawMaterialId: formData.rawMaterialId,
        movementType: formData.movementType,
        quantity: parseFloat(formData.quantity),
        movementDate: formData.movementDate,
        notes: formData.notes.trim() === '' ? null : formData.notes.trim(),
        responsiblePerson: formData.responsiblePerson,
        sourceDocument: formData.movementType === 'Inbound' ? formData.sourceDocument || null : null,
        supplier: formData.movementType === 'Inbound' ? formData.supplier || null : null,
        destinationDocument: formData.movementType === 'Outbound' ? formData.destinationDocument || null : null,
        departmentOrProject: formData.movementType === 'Outbound' ? formData.departmentOrProject || null : null,
        fromLocation: fromLocationName,
        toLocation: toLocationName,
        adjustmentReason: formData.movementType === 'Adjustment' ? formData.adjustmentReason || null : null,
        adjustmentType: formData.movementType === 'Adjustment' ? formData.adjustmentType || null : null,
        unitCost: (formData.movementType === 'Inbound' || (formData.movementType === 'Adjustment' && formData.adjustmentType === 'Increase')) ? parseFloat(formData.unitCost) : null,
        expiryDate: (formData.movementType === 'Inbound' && formData.expiryDate) ? formData.expiryDate : null,
        isCashInvoice: formData.isCash
      };

      if (isEditingMovement) {
        dataToSubmit.id = id;
        await updateMutation.mutateAsync({ id, data: dataToSubmit });
      } else {
        await recordMutation.mutateAsync(dataToSubmit);
      }

      setModalContent({
        title: 'PROTOCOL SUCCESS',
        message: isEditingMovement ? 'Flux record recalibrated.' : 'Flux vector successfully committed to grid.',
        type: 'success'
      });
      setModalOpen(true);
      setTimeout(() => {
        setModalOpen(false);
        navigate('/inventory/raw-materials/movements');
      }, 1500);
    } catch (err) {
      setModalContent({ title: 'PROTOCOL BREACH', message: err?.message || 'Flux initiation failed.', type: 'error' });
      setModalOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (lookupsLoading || (isEditingMovement && movementLoading)) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 text-slate-400">
        <div className="relative mb-6">
          <div className="w-24 h-24 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
          <Database className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.6em] italic animate-pulse">Synchronizing Lookup Matrix...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full animate-pulse" />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto space-y-12">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                {isEditingMovement ? <RefreshCw className="w-8 h-8 text-indigo-500" /> : <Activity className="w-8 h-8 text-indigo-500" />}
              </div>
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                  {isEditingMovement ? 'Flux ' : 'Initiate '}<span className="text-indigo-600 dark:text-indigo-400">Vector</span>
                </h1>
              </div>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Zap size={14} className="text-indigo-500" /> Defining Temporal Path & Scalar Magnitude
            </p>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/inventory/raw-materials/movements')}
            className="w-full lg:w-auto px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-500 font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
          >
            <XCircle size={18} /> Abort Protocol
          </motion.button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />

              <div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
                <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
                  <Database size={24} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none">PRIMARY AXIS</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                <Select
                  label="SUBJECT DESIGNATION"
                  name="rawMaterialId"
                  value={formData.rawMaterialId}
                  onChange={handleChange}
                  options={rawMaterialOptions}
                  placeholder="SCANSUBJECT..."
                  icon={<Package className="text-indigo-500" />}
                  error={errors.rawMaterialId}
                  required
                  disabled={isEditingMovement}
                  className="glass-input"
                />

                <Select
                  label="VECTOR CLASS"
                  name="movementType"
                  value={formData.movementType}
                  onChange={handleChange}
                  options={movementTypes}
                  placeholder="DEFINEPATH..."
                  icon={<Zap className="text-indigo-500" />}
                  error={errors.movementType}
                  required
                  disabled={isEditingMovement}
                  className="glass-input"
                />

                <Input
                  label={`SCALAR MAGNITUDE ${uomForSelectedMaterial ? `(${uomForSelectedMaterial})` : ''}`}
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="any"
                  icon={<Hash className="text-indigo-500" />}
                  error={errors.quantity}
                  required
                  className="glass-input"
                />

                <Input
                  label="TEMPORAL MARK"
                  name="movementDate"
                  type="date"
                  value={formData.movementDate}
                  onChange={handleChange}
                  icon={<Calendar className="text-indigo-500" />}
                  error={errors.movementDate}
                  required
                  className="glass-input"
                />

                <Input
                  label="AUTHORITY IDENTIFIER"
                  name="responsiblePerson"
                  type="text"
                  value={formData.responsiblePerson}
                  onChange={handleChange}
                  placeholder="AUTH_ID..."
                  icon={<User className="text-indigo-500" />}
                  error={errors.responsiblePerson}
                  required
                  className="glass-input"
                />
              </div>
            </Card>
          </motion.div>

          <AnimatePresence mode="wait">
            {formData.movementType && (
              <motion.div
                key={formData.movementType}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: "circOut" }}
              >
                <Card className="p-10 bg-slate-950 dark:bg-slate-900 backdrop-blur-3xl rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden text-white">
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

                  <div className="flex items-center gap-4 mb-10 border-b border-white/10 pb-6">
                    <div className="p-3 bg-blue-600 rounded-2xl shadow-lg">
                      <MapPin size={24} />
                    </div>
                    <h2 className="text-2xl font-black text-white uppercase italic tracking-widest leading-none">VECTOR PARAMETERS</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                    {formData.movementType === 'Inbound' && (
                      <>
                        <Input
                          label="LOT VALUATION (PER UNIT)"
                          name="unitCost"
                          type="number"
                          value={formData.unitCost}
                          onChange={handleChange}
                          placeholder="0.00"
                          step="0.01"
                          icon={<Landmark className="text-emerald-500" />}
                          error={errors.unitCost}
                          required
                          className="glass-input-dark font-mono"
                        />
                        <div className="flex items-center gap-4 py-4">
                          <input
                            type="checkbox"
                            id="isCash"
                            name="isCash"
                            checked={formData.isCash}
                            onChange={(e) => setFormData(prev => ({ ...prev, isCash: e.target.checked }))}
                            className="w-5 h-5 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500"
                          />
                          <label htmlFor="isCash" className="text-[10px] font-black uppercase tracking-widest italic text-white/60">
                            Cash Protocol (Auto-Debit)
                          </label>
                        </div>
                        <Input
                          label="SOURCE DOCUMENT (PO#)"
                          name="sourceDocument"
                          value={formData.sourceDocument}
                          onChange={handleChange}
                          placeholder="PO-TRACE-ID..."
                          icon={<Clipboard className="text-blue-500" />}
                          error={errors.sourceDocument}
                          required
                          className="glass-input-dark"
                        />
                        <Select
                          label="ORIGIN SUPPLIER"
                          name="supplier"
                          value={formData.supplier}
                          onChange={handleChange}
                          options={suppliers}
                          placeholder="SELECTORIGIN..."
                          icon={<Factory className="text-blue-500" />}
                          className="glass-input-dark"
                        />
                        <Select
                          label="TARGET HUB"
                          name="toLocation"
                          value={formData.toLocation}
                          onChange={handleChange}
                          options={filteredToLocations}
                          placeholder="SELECTTARGET..."
                          icon={<MapPin className="text-blue-500" />}
                          error={errors.toLocation}
                          required
                          className="glass-input-dark"
                        />
                        <Input
                          label="EXPIRY MARK (OPTIONAL)"
                          name="expiryDate"
                          type="date"
                          value={formData.expiryDate}
                          onChange={handleChange}
                          icon={<Calendar className="text-amber-500" />}
                          className="glass-input-dark"
                        />
                      </>
                    )}

                    {formData.movementType === 'Outbound' && (
                      <>
                        <Input
                          label="DESTINATION DOCUMENT (SO#)"
                          name="destinationDocument"
                          value={formData.destinationDocument}
                          onChange={handleChange}
                          placeholder="SO-TRACE-ID..."
                          icon={<Clipboard className="text-rose-500" />}
                          error={errors.destinationDocument}
                          required
                          className="glass-input-dark"
                        />
                        <Input
                          label="TARGET NODE (DEPT/PROJECT)"
                          name="departmentOrProject"
                          value={formData.departmentOrProject}
                          onChange={handleChange}
                          placeholder="NODE_ID..."
                          icon={<Landmark className="text-rose-500" />}
                          error={errors.departmentOrProject}
                          required
                          className="glass-input-dark"
                        />
                        <Select
                          label="ORIGIN HUB"
                          name="fromLocation"
                          value={formData.fromLocation}
                          onChange={handleChange}
                          options={filteredFromLocations}
                          placeholder="SELECTORIGIN..."
                          icon={<MapPin className="text-rose-500" />}
                          error={errors.fromLocation}
                          required
                          className="glass-input-dark"
                        />
                      </>
                    )}

                    {formData.movementType === 'Transfer' && (
                      <>
                        <Select
                          label="ORIGIN HUB"
                          name="fromLocation"
                          value={formData.fromLocation}
                          onChange={handleChange}
                          options={filteredFromLocations}
                          placeholder="SELECTORIGIN..."
                          icon={<MapPin className="text-blue-400" />}
                          error={errors.fromLocation}
                          required
                          className="glass-input-dark"
                        />
                        <Select
                          label="TARGET HUB"
                          name="toLocation"
                          value={formData.toLocation}
                          onChange={handleChange}
                          options={filteredToLocations}
                          placeholder="SELECTTARGET..."
                          icon={<MapPin className="text-emerald-400" />}
                          error={errors.toLocation}
                          required
                          className="glass-input-dark"
                        />
                      </>
                    )}

                    {formData.movementType === 'Adjustment' && (
                      <>
                        <Select
                          label="ADJUSTMENT POLARITY"
                          name="adjustmentType"
                          value={formData.adjustmentType}
                          onChange={handleChange}
                          options={adjustmentTypes}
                          placeholder="SELECTDIR..."
                          icon={formData.adjustmentType === 'Increase' ? <PlusCircle className="text-emerald-500" /> : <MinusCircle className="text-rose-500" />}
                          error={errors.adjustmentType}
                          required
                          className="glass-input-dark"
                        />
                        {formData.adjustmentType === 'Increase' && (
                          <Input
                            label="LOT VALUATION (PER UNIT)"
                            name="unitCost"
                            type="number"
                            value={formData.unitCost}
                            onChange={handleChange}
                            placeholder="0.00"
                            step="0.01"
                            icon={<Landmark className="text-emerald-500" />}
                            error={errors.unitCost}
                            required
                            className="glass-input-dark font-mono"
                          />
                        )}
                        <Select
                          label="LOGIC ASSERTION (REASON)"
                          name="adjustmentReason"
                          value={formData.adjustmentReason}
                          onChange={handleChange}
                          options={adjustmentReasons}
                          placeholder="SELECTLOGIC..."
                          icon={<Info className="text-amber-500" />}
                          error={errors.adjustmentReason}
                          required
                          className="glass-input-dark"
                        />
                      </>
                    )}
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl">
              <div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
                <div className="p-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl shadow-lg">
                  <BookOpen size={24} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none">SIGNAL ANNOTATIONS</h2>
              </div>

              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                placeholder="ANNOTATE FLUX EVENT..."
                className="w-full bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-[2rem] font-bold italic text-sm p-8 focus:ring-8 ring-indigo-500/10 outline-none transition-all shadow-inner"
              />

              <div className="flex flex-col sm:flex-row justify-end items-center gap-6 mt-12">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate('/inventory/raw-materials/movements')}
                  disabled={submitting}
                  className="w-full sm:w-auto px-12 py-5 rounded-2xl font-black uppercase text-xs italic tracking-widest border-2 border-slate-200 dark:border-slate-700"
                >
                  Abort Initiation
                </Button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={submitting}
                  className={`w-full sm:w-auto px-16 py-5 rounded-2xl font-black uppercase text-xs italic tracking-widest shadow-2xl flex items-center justify-center gap-4 ${submitting ? 'bg-slate-400' : 'bg-indigo-600 text-white shadow-indigo-600/20'}`}
                >
                  {submitting ? (
                    <>
                      <LoadingSpinner size="sm" className="text-white" /> EXECUTING...
                    </>
                  ) : (
                    <>
                      <Save size={20} /> {isEditingMovement ? 'Commit Calibration' : 'Authorize Flux'}
                    </>
                  )}
                </motion.button>
              </div>
            </Card>
          </motion.div>
        </form>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] border border-white/20 shadow-2xl overflow-hidden p-12 text-center"
            >
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-8 ${modalContent.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                {modalContent.type === 'success' ? <Activity size={40} /> : <AlertTriangle size={40} />}
              </div>
              <h2 className={`text-4xl font-black italic tracking-tighter uppercase mb-4 ${modalContent.type === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {modalContent.title}
              </h2>
              <p className="text-sm font-bold text-slate-500 italic mb-8 uppercase tracking-widest leading-relaxed">
                {modalContent.message}
              </p>
              <Button
                onClick={() => setModalOpen(false)}
                className="w-full py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl font-black uppercase italic tracking-widest"
              >
                ACKNOWLEDGE
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RawMaterialMovementPage;