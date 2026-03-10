import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save, XCircle, Package, Tag, DollarSign, Factory, Clock, MapPin,
  Info, Clipboard, Image as ImageIcon, Hash, Box, Settings, Sparkles,
  Cpu, LayoutGrid, Layers, Database, ChevronRight, AlertCircle
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';
import { useFinishedGood, useCreateFinishedGood, useUpdateFinishedGood, useFinishedGoodsInfo } from '../hooks/useFinishedGoods';

// No static mock data here anymore

const FormSection = ({ title, icon: Icon, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 p-8 shadow-2xl relative overflow-hidden group"
  >
    <div className="absolute top-0 right-0 p-12 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/10 transition-colors" />
    <div className="flex items-center gap-4 mb-8 border-b border-white dark:border-slate-700/50 pb-4 relative z-10">
      <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl">
        <Icon size={20} />
      </div>
      <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">{title}</h3>
    </div>
    <div className="relative z-10 space-y-6">
      {children}
    </div>
  </motion.div>
);

const FinishedGoodFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    product_id: '',
    productCode: '',
    name: '',
    description: '',
    category: '',
    selling_price: '',
    cost_price: '',
    quantity: '',
    min_stock_level: '',
    location: '',
    imageUrl: '',
    lot_number: '',
    serial_number: '',
    assemblyTime: '',
    materialsUsed: '',
  });

  const [metadata, setMetadata] = useState({ products: [], categories: [], locations: [] });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', type: '' });

  const { data: finishedGoodResponse, isLoading: finishedGoodLoading } = useFinishedGood(id);
  const { data: infoResponse } = useFinishedGoodsInfo();
  const createMutation = useCreateFinishedGood();
  const updateMutation = useUpdateFinishedGood();

  useEffect(() => {
    if (infoResponse?.data) {
      setMetadata(infoResponse.data);
    }
  }, [infoResponse]);

  useEffect(() => {
    if (isEditing && finishedGoodResponse) {
      const data = finishedGoodResponse?.data || finishedGoodResponse;
      setFormData({
        product_id: data.product_id || '',
        productCode: data.sku || data.productCode || '',
        name: data.product_name || data.name || '',
        description: data.description || '',
        category: data.category || '',
        selling_price: data.selling_price || '',
        cost_price: data.cost_price || '',
        quantity: data.quantity || '',
        min_stock_level: data.min_stock_level || '',
        location: data.location || '',
        imageUrl: data.image_url || data.imageUrl || '',
        lot_number: data.lot_number || '',
        serial_number: data.serial_number || '',
        assemblyTime: data.assembly_time || '',
        materialsUsed: Array.isArray(data.materials_used || data.materialsUsed)
          ? (data.materials_used || data.materialsUsed).join(', ')
          : (data.materials_used || data.materialsUsed || ''),
      });
    }
  }, [id, isEditing, finishedGoodResponse]);

  const handleProductChange = (e) => {
    const productId = e.target.value;
    const selectedProduct = metadata.products.find(p => p.value === productId);

    setFormData(prev => ({
      ...prev,
      product_id: productId,
      name: selectedProduct?.product_name || '',
      productCode: selectedProduct?.sku || '',
      category: selectedProduct?.category || '',
      description: selectedProduct?.description || '',
      selling_price: selectedProduct?.price || '',
      cost_price: selectedProduct?.cost_price || '',
    }));
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.productCode?.trim()) newErrors.productCode = 'Required Signal.';
    if (!formData.name?.trim()) newErrors.name = 'Required Descriptor.';
    if (!formData.category) newErrors.category = 'Classification Required.';
    if (formData.selling_price === '' || isNaN(formData.selling_price) || formData.selling_price <= 0)
      newErrors.selling_price = 'Must be > 0.';
    if (formData.cost_price === '' || isNaN(formData.cost_price) || formData.cost_price < 0)
      newErrors.cost_price = 'Invalid Logic.';
    if (!isEditing && (formData.quantity === '' || isNaN(formData.quantity) || formData.quantity < 0))
      newErrors.quantity = 'Invalid Balance.';
    if (formData.min_stock_level === '' || isNaN(formData.min_stock_level) || formData.min_stock_level < 0)
      newErrors.min_stock_level = 'Invalid Protocol.';
    if (!formData.location) newErrors.location = 'Spatial Hub Required.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      setModalContent({ title: 'Logic Fault', message: 'Registry parameters contain invalid signatures.', type: 'error' });
      setModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        product_id: formData.product_id,
        name: formData.name,
        productCode: formData.productCode,
        sku: formData.productCode,
        description: formData.description,
        category: formData.category,
        selling_price: parseFloat(formData.selling_price),
        cost_price: parseFloat(formData.cost_price),
        quantity: parseFloat(formData.quantity || 0),
        min_stock_level: parseFloat(formData.min_stock_level),
        location: formData.location,
        lot_number: formData.lot_number,
        serial_number: formData.serial_number,
        assembly_time: formData.assemblyTime,
        materials_used: typeof formData.materialsUsed === 'string'
          ? formData.materialsUsed.split(',').map(m => m.trim()).filter(Boolean)
          : (Array.isArray(formData.materialsUsed) ? formData.materialsUsed : []),
        image_url: formData.imageUrl || null,
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ id, data: payload });
        setModalContent({ title: 'Sequence Complete', message: 'Subject intelligence updated on the main grid.', type: 'success' });
      } else {
        await createMutation.mutateAsync(payload);
        setModalContent({ title: 'Enrollment Complete', message: 'New asset signature successfully registered.', type: 'success' });
      }

      setModalOpen(true);
      setTimeout(() => {
        setModalOpen(false);
        navigate('/inventory/finished-goods');
      }, 1500);
    } catch (err) {
      console.error('Submission error:', err);
      setModalContent({ title: 'Fatal Desync', message: `Nexus failed to register the subject: ${err.message}`, type: 'error' });
      setModalOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (isEditing && finishedGoodLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Accessing Configuration Matrix...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-500/20 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -120, 0], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-indigo-500/20 blur-[120px] rounded-full"
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <Box className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Subject <span className="text-blue-600 dark:text-blue-400">Config</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Sparkles size={14} className="text-blue-500" /> {isEditing ? `REFINING SIGNATURE: ${formData.productCode}` : 'NEW ASSET ENROLLMENT PROTOCOL'}
            </p>
          </motion.div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/inventory/finished-goods')}
              className="px-8 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 text-slate-400 font-black uppercase text-[10px] tracking-widest italic border border-white dark:border-slate-800 hover:text-slate-600 dark:hover:text-white transition-all shadow-lg"
            >
              Abort Protocol
            </button>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <FormSection title="Core Identity" icon={Cpu} delay={0.1}>
              <Select
                label="Product Definition"
                name="product_id"
                value={formData.product_id}
                onChange={handleProductChange}
                options={metadata.products}
                placeholder="SELECT BASE PRODUCT..."
                icon={<Box size={18} />}
                error={errors.product_id}
                className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Product Code / SKU"
                  name="productCode"
                  value={formData.productCode}
                  onChange={handleChange}
                  placeholder="SKU-..."
                  icon={<Hash size={18} />}
                  error={errors.productCode}
                  readOnly
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic opacity-70"
                />
                <Input
                  label="Lot / Batch Number"
                  name="lot_number"
                  value={formData.lot_number}
                  onChange={handleChange}
                  placeholder="LOT-202X-..."
                  icon={<Layers size={18} />}
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                />
              </div>
              <Input
                label="Asset Descriptor"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="AUTO-FILLED..."
                icon={<Package size={18} />}
                error={errors.name}
                className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Select
                  label="Registry Classification"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  options={metadata.categories}
                  placeholder="CHOOSE CLASS..."
                  icon={<Tag size={18} />}
                  error={errors.category}
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                />
                <Input
                  label="Serial Number"
                  name="serial_number"
                  value={formData.serial_number}
                  onChange={handleChange}
                  placeholder="SN-..."
                  icon={<Settings size={18} />}
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                />
              </div>
            </FormSection>

            <FormSection title="Financial Parameters" icon={DollarSign} delay={0.2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Market Valuation ($)"
                  name="selling_price"
                  type="number"
                  value={formData.selling_price}
                  onChange={handleChange}
                  placeholder="0.00"
                  icon={<DollarSign size={18} />}
                  error={errors.selling_price}
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                />
                <Input
                  label="Genesis Cost ($)"
                  name="cost_price"
                  type="number"
                  value={formData.cost_price}
                  onChange={handleChange}
                  placeholder="0.00"
                  icon={<Factory size={18} />}
                  error={errors.cost_price}
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                />
              </div>
              <Input
                label="Assembly Temporal Cycle"
                name="assemblyTime"
                value={formData.assemblyTime}
                onChange={handleChange}
                placeholder="e.g., 8 HOURS"
                icon={<Clock size={18} />}
                className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
              />
            </FormSection>

            <FormSection title="Logistics & Storage" icon={Database} delay={0.3}>
              <Select
                label="Spatial Hub Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                options={metadata.locations}
                placeholder="ASSIGN HUB..."
                icon={<MapPin size={18} />}
                error={errors.location}
                className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {!isEditing && (
                  <Input
                    label="Quantum Balance"
                    name="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="INITIAL QTY"
                    icon={<Layers size={18} />}
                    error={errors.quantity}
                    className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                  />
                )}
                <Input
                  label="Critical Threshold"
                  name="min_stock_level"
                  type="number"
                  value={formData.min_stock_level}
                  onChange={handleChange}
                  placeholder="MIN LEVEL"
                  icon={<AlertCircle size={18} />}
                  error={errors.min_stock_level}
                  className="bg-white/50 dark:bg-slate-950/50 border-white/50 dark:border-slate-800 focus:ring-blue-500/50 transition-all font-mono italic"
                />
              </div>
            </FormSection>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center pt-8"
          >
            <button
              type="submit"
              disabled={submitting}
              className="group relative w-full max-md:max-w-md h-20 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-sm tracking-[0.3em] italic rounded-3xl shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {submitting ? (
                <div className="flex items-center gap-3">
                  <LoadingSpinner size="sm" color="currentColor" />
                  <span>Transmitting...</span>
                </div>
              ) : (
                <>
                  <Save size={24} className="group-hover:scale-110 transition-transform" />
                  <span>{isEditing ? 'COMMIT UPDATES' : 'FINALIZE ENROLLMENT'}</span>
                </>
              )}
              <div className="absolute inset-0 bg-blue-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </motion.div>
        </form >
      </div >

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" onClick={() => setModalOpen(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative z-10">
              <Alert
                type={modalContent.type}
                title={modalContent.title}
                message={modalContent.message}
                onClose={() => setModalOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div >
  );
};

export default FinishedGoodFormPage;