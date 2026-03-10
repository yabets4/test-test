import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusCircle, Save, XCircle, Trash2, Tag, Ruler, Weight,
  Dna, Settings, Image, Upload, ArrowLeft, Layers,
  Activity, DollarSign, AlertCircle, Info, ShieldCheck,
  Package, Box, LayoutGrid
} from 'lucide-react';
import { useProduct, useCreateProduct, useUpdateProduct } from '../hooks/useProducts';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const productCategories = [
  { value: 'Living Room Sofas', label: 'Living Room Sofas' },
  { value: 'Dining Tables', label: 'Dining Tables' },
  { value: 'Accent Chairs', label: 'Accent Chairs' },
  { value: 'Bedroom Furniture', label: 'Bedroom Furniture' },
  { value: 'Storage & Shelving', label: 'Storage & Shelving' },
  { value: 'Outdoor Furniture', label: 'Outdoor Furniture' },
  { value: 'Lighting', label: 'Lighting' },
];

const productStatuses = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Discontinued', label: 'Discontinued' },
];

const productTypes = [
  { value: 'fixed', label: 'Fixed Product' },
  { value: 'customizable', label: 'Customizable Product (Template)' },
];

const attributeTypes = [
  { value: 'range', label: 'Range (e.g., Dimensions)' },
  { value: 'select', label: 'Select (e.g., Material Options)' },
  { value: 'number', label: 'Number (e.g., Quantity)' },
];

const dimensionUnits = [
  { value: 'mm', label: 'Millimeters (mm)' },
  { value: 'cm', label: 'Centimeters (cm)' },
  { value: 'm', label: 'Meters (m)' },
  { value: 'inch', label: 'Inches (in)' },
];

const weightUnits = [
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'g', label: 'Grams (g)' },
  { value: 'lb', label: 'Pounds (lb)' },
];

const generateUniqueId = (prefix = 'ID') => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
};

const ProductCatalogFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    id: generateUniqueId('PROD'),
    sku: '',
    name: '',
    description: '',
    price: 0,
    stock: 0,
    uom: 'Each',
    dimensions: { length: 0, width: 0, height: 0, unit: 'cm' },
    weight: { value: 0, unit: 'kg' },
    status: 'Active',
    costPrice: 0,
    category: '',
    tags: '',
    type: 'fixed',
    media: [],
    variants: [],
    configurableAttributes: [],
    is_sellable_online: false,
    sales_mode: 'Buy',
  });

  const [optionInputs, setOptionInputs] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const productMediaInputRef = useRef(null);

  const { data: productQuery, isLoading: productLoading, isError: productError } = useProduct(id);

  useEffect(() => {
    if (!isEditMode) return;
    if (productLoading) {
      setLoading(true);
      return;
    }
    setLoading(false);
    if (productError) {
      setError('Registry Link Critical Failure: Asset not found for refinement.');
      return;
    }

    const p = productQuery?.data || productQuery;
    if (p) {
      // Process variants
      let processedVariants = [];
      const rawVariants = p.variants ?? p.variants_json ?? p.variants_list ?? [];
      try {
        const arr = typeof rawVariants === 'string' ? JSON.parse(rawVariants) : rawVariants;
        if (Array.isArray(arr)) {
          processedVariants = arr.map(v => ({
            id: v.id || v.variant_id || generateUniqueId('V'),
            sku: v.sku || '',
            color: v.attributes?.color ?? v.color ?? '',
            material: v.attributes?.material ?? v.material ?? '',
            price: typeof v.price !== 'undefined' ? v.price : 0,
            stock: typeof v.stock !== 'undefined' ? v.stock : 0,
            media: v.media ? (typeof v.media === 'string' ? { existingUrl: v.media } : (Array.isArray(v.media) ? { existingUrl: v.media[0] } : v.media)) : ''
          }));
        }
      } catch (e) {
        processedVariants = [];
      }

      // Process attributes
      let processedAttrs = [];
      const rawAttrs = p.configurable_attributes ?? p.configurableAttributes ?? [];
      try {
        const arr = typeof rawAttrs === 'string' ? JSON.parse(rawAttrs) : rawAttrs;
        if (Array.isArray(arr)) processedAttrs = arr;
      } catch (e) {
        processedAttrs = [];
      }

      setFormData(prev => ({
        ...prev,
        id: p.id || p.product_id || prev.id,
        sku: p.sku ?? p.SKU ?? p.code ?? prev.sku,
        name: p.product_name ?? prev.name,
        description: p.description ?? p.desc ?? prev.description,
        price: typeof p.price !== 'undefined' ? p.price : prev.price,
        costPrice: p.cost_price ?? p.costPrice ?? prev.costPrice,
        uom: p.uom ?? prev.uom,
        category: p.category ?? prev.category,
        status: p.status ?? prev.status,
        type: p.product_type ?? p.type ?? prev.type,
        stock: typeof p.stock !== 'undefined' ? p.stock : prev.stock,
        tags: p.tags ? (Array.isArray(p.tags) ? p.tags.join(', ') : p.tags) : (prev.tags || ''),
        dimensions: {
          length: p.length ?? p.dimensions?.length ?? prev.dimensions.length,
          width: p.width ?? p.dimensions?.width ?? prev.dimensions.width,
          height: p.height ?? p.dimensions?.height ?? prev.dimensions.height,
          unit: p.dimension_unit ?? p.dimensions?.unit ?? prev.dimensions.unit,
        },
        weight: {
          value: p.weight_value ?? p.weight?.value ?? prev.weight.value,
          unit: p.weight_unit ?? p.weight?.unit ?? prev.weight.unit,
        },
        media: Array.isArray(p.media) ? p.media.map(url => ({ existingUrl: url })) : (p.image_url ? [{ existingUrl: p.image_url }] : prev.media),
        variants: processedVariants,
        configurableAttributes: processedAttrs,
        is_sellable_online: p.is_sellable_online ?? prev.is_sellable_online,
        sales_mode: p.sales_mode ?? prev.sales_mode,
      }));
    }
  }, [isEditMode, productLoading, productError, productQuery]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDimensionChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      dimensions: {
        ...prev.dimensions,
        [name]: parseFloat(value) || 0,
      }
    }));
  };

  const handleWeightChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      weight: {
        ...prev.weight,
        [name]: parseFloat(value) || 0,
      }
    }));
  };

  const handleProductMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          media: [...prev.media, { file, preview: reader.result }]
        }));
      };
      reader.readAsDataURL(file);
    });
    if (productMediaInputRef.current) {
      productMediaInputRef.current.value = '';
    }
  };

  const handleRemoveProductMedia = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      media: prev.media.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { id: generateUniqueId('V'), sku: '', color: '', material: '', price: 0, media: '' }]
    }));
  };

  const handleVariantChange = (index, e) => {
    const { name, value } = e.target;
    const updatedVariants = formData.variants.map((variant, i) =>
      i === index ? { ...variant, [name]: value } : variant
    );
    setFormData(prev => ({ ...prev, variants: updatedVariants }));
  };

  const handleVariantImageUpload = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const updatedVariants = formData.variants.map((variant, i) =>
          i === index ? { ...variant, media: { file, preview: reader.result } } : variant
        );
        setFormData(prev => ({ ...prev, variants: updatedVariants }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveVariant = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleAddAttribute = () => {
    setFormData(prev => ({
      ...prev,
      configurableAttributes: [
        ...prev.configurableAttributes,
        {
          id: generateUniqueId('ATTR'),
          name: '',
          type: 'select',
          description: '',
          options: [],
          min: 0,
          max: 0,
          unit: ''
        }
      ]
    }));
  };

  const handleAttributeChange = (index, field, value) => {
    const updated = formData.configurableAttributes.map((attr, i) =>
      i === index ? { ...attr, [field]: value } : attr
    );
    setFormData(prev => ({ ...prev, configurableAttributes: updated }));
  };

  const handleRemoveAttribute = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      configurableAttributes: prev.configurableAttributes.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleOptionInputChange = (attrId, value) => {
    setOptionInputs(prev => ({ ...prev, [attrId]: value }));
  };

  const handleAddOption = (attrIndex, attrId) => {
    const option = optionInputs[attrId];
    if (!option || !option.trim()) return;

    const updated = formData.configurableAttributes.map((attr, i) => {
      if (i === attrIndex) {
        const options = Array.isArray(attr.options) ? attr.options : [];
        if (!options.includes(option.trim())) {
          return { ...attr, options: [...options, option.trim()] };
        }
      }
      return attr;
    });

    setFormData(prev => ({ ...prev, configurableAttributes: updated }));
    setOptionInputs(prev => ({ ...prev, [attrId]: '' }));
  };

  const handleRemoveOption = (attrIndex, optIndex) => {
    const updated = formData.configurableAttributes.map((attr, i) => {
      if (i === attrIndex) {
        return { ...attr, options: attr.options.filter((_, j) => j !== optIndex) };
      }
      return attr;
    });
    setFormData(prev => ({ ...prev, configurableAttributes: updated }));
  };

  const productCreateMut = useCreateProduct();
  const productUpdateMut = useUpdateProduct();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (!formData.name || !formData.sku || !formData.category || !formData.type) {
        throw new Error('Mandatory product parameters are missing from the requisition.');
      }

      const productToSave = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
        price: parseFloat(formData.price) || 0,
        costPrice: parseFloat(formData.costPrice) || 0,
      };

      const payload = { ...productToSave };
      payload.length = formData.dimensions.length;
      payload.width = formData.dimensions.width;
      payload.height = formData.dimensions.height;
      payload.dimension_unit = formData.dimensions.unit;
      payload.weight_value = formData.weight.value;
      payload.weight_unit = formData.weight.unit;
      payload.product_type = formData.type;
      payload.cost_price = formData.costPrice;
      payload.stock = parseInt(formData.stock) || 0;
      payload.tags = Array.isArray(productToSave.tags) ? productToSave.tags : [];
      payload.configurableAttributes = formData.configurableAttributes;
      payload.is_sellable_online = formData.is_sellable_online;
      payload.sales_mode = formData.sales_mode;

      const hasFiles = (formData.media && formData.media.some(m => m && m.file)) || (formData.variants && formData.variants.some(v => v.media && v.media.file));

      if (hasFiles) {
        const fd = new FormData();
        const mediaFiles = [];
        (formData.media || []).forEach(m => { if (m && m.file) mediaFiles.push(m.file); });
        (formData.variants || []).forEach(v => { if (v && v.media && v.media.file) mediaFiles.push(v.media.file); });
        mediaFiles.forEach(file => fd.append('images', file));

        fd.append('name', payload.name || '');
        fd.append('sku', payload.sku || '');
        fd.append('description', payload.description || '');
        fd.append('price', String(payload.price || 0));
        fd.append('category', payload.category || '');
        fd.append('status', payload.status || 'Active');
        fd.append('uom', payload.uom || '');
        fd.append('product_type', payload.product_type || '');
        fd.append('stock', String(payload.stock || 0));
        fd.append('cost_price', String(payload.cost_price || 0));
        fd.append('length', String(payload.length || 0));
        fd.append('width', String(payload.width || 0));
        fd.append('height', String(payload.height || 0));
        fd.append('dimension_unit', payload.dimension_unit || '');
        fd.append('weight_value', String(payload.weight_value || 0));
        fd.append('weight_unit', payload.weight_unit || '');
        (payload.tags || []).forEach(t => fd.append('tags[]', t));
        if (payload.configurableAttributes) {
          fd.append('configurableAttributes', JSON.stringify(payload.configurableAttributes));
        }
        fd.append('is_sellable_online', String(payload.is_sellable_online));
        fd.append('sales_mode', payload.sales_mode || 'Buy');

        if (payload.type === 'fixed') {
          const safeVariants = (payload.variants || []).map(v => {
            const { media, ...rest } = v;
            const mediaUrl = media && media.existingUrl ? media.existingUrl : undefined;
            return mediaUrl ? { ...rest, media: mediaUrl } : rest;
          });
          fd.append('variants', JSON.stringify(safeVariants));
        }

        if (isEditMode) await productUpdateMut.mutateAsync({ id: formData.id, data: fd });
        else await productCreateMut.mutateAsync(fd);
      } else {
        if (isEditMode) await productUpdateMut.mutateAsync({ id: formData.id, data: payload });
        else await productCreateMut.mutateAsync(payload);
      }

      navigate('/product/product-catalog');
    } catch (err) {
      setError(err.message || 'Critical logic error during requisition processing.');
      console.error('Submission error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
          <Settings className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-purple-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Starting up...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <motion.button
            whileHover={{ x: -5 }}
            onClick={() => navigate('/product/product-catalog')}
            className="flex items-center gap-3 text-slate-400 hover:text-purple-500 transition-colors group"
          >
            <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-md group-hover:shadow-lg transition-all border border-slate-200 dark:border-slate-700">
              <ArrowLeft size={18} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest italic text-purple-500/80">Cancel</span>
          </motion.button>

          <div className="flex items-center gap-4">
            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest italic border ${isEditMode ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
              {isEditMode ? 'Edit Product' : 'Register New Product'}
            </div>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section>
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-purple-600 text-white rounded-2xl shadow-xl">
                <LayoutGrid size={24} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                  Product <span className="text-purple-600">Information</span>
                </h1>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic mt-1">Basic Details</p>
              </div>
            </div>

            <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-2xl space-y-8 rounded-[3rem]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Input
                    label="SKU / Code"
                    name="sku"
                    value={formData.sku}
                    onChange={handleChange}
                    placeholder="e.g., SOFA-MOD-GRY-3S"
                    required
                    disabled={isEditMode}
                    className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                  />
                  <Input
                    label="Product Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Modern Gray 3-Seater Sofa"
                    required
                    className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                  />
                  <Select
                    label="Category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    options={productCategories}
                    required
                    className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                  />
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Select
                      label="Status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      options={productStatuses}
                      required
                      className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                    />
                    <Input
                      label="UoM"
                      name="uom"
                      value={formData.uom}
                      onChange={handleChange}
                      placeholder="e.g., Each"
                      required
                      className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                    />
                  </div>
                  <Select
                    label="Product Type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    options={productTypes}
                    required
                    disabled={isEditMode}
                    className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                  />
                  <Input
                    label="Tags"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    placeholder="e.g., Modern, Fabric, Living Room"
                    className="h-14 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase transition-all"
                    icon={<Tag className="w-5 h-5 text-purple-500/50" />}
                  />
                </div>
              </div>
              <Input
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Provide detailed description and notes..."
                type="textarea"
                className="rounded-[2rem] bg-white/50 dark:bg-slate-900/50 border-none font-bold italic text-xs transition-all min-h-[120px]"
              />
              <div className="pt-6 border-t border-slate-100 dark:border-slate-700/50 mt-6">
                <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-all ${formData.is_sellable_online ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                      onClick={() => setFormData(p => ({ ...p, is_sellable_online: !p.is_sellable_online }))}
                    >
                      <motion.div
                        animate={{ x: formData.is_sellable_online ? 24 : 2 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white italic">Available on Storefront</span>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest italic leading-none mt-1">Enable direct Lead visibility</p>
                    </div>
                  </div>

                  {formData.is_sellable_online && (
                    <div className="flex-1 max-w-xs">
                      <Select
                        label="Storefront Interaction Mode"
                        name="sales_mode"
                        value={formData.sales_mode}
                        onChange={handleChange}
                        options={[
                          { value: 'Buy', label: 'E-Commerce: Direct Purchase' },
                          { value: 'Get Price', label: 'Enterprise: Get Price (Quote Request)' }
                        ]}
                        className="h-12 rounded-xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[9px] uppercase transition-all shadow-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section>
              <div className="flex items-center gap-4 mb-6">
                <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg">
                  <Ruler size={18} />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Dimensions & Size</h2>
              </div>
              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[2.5rem]">
                <div className="grid grid-cols-2 gap-4">
                  {['length', 'width', 'height'].map(dim => (
                    <Input
                      key={dim}
                      label={dim.toUpperCase()}
                      name={dim}
                      value={formData.dimensions[dim]}
                      onChange={handleDimensionChange}
                      type="number"
                      className="h-12 rounded-xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-mono text-xs italic"
                    />
                  ))}
                  <Select
                    label="UNIT"
                    name="unit"
                    value={formData.dimensions.unit}
                    onChange={handleDimensionChange}
                    options={dimensionUnits}
                    className="h-12 rounded-xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-black text-[10px] uppercase italic"
                  />
                </div>
              </Card>
            </section>

            <section>
              <div className="flex items-center gap-4 mb-6">
                <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-lg">
                  <Weight size={18} />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Weight Details</h2>
              </div>
              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[2.5rem]">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="VALUE"
                    name="value"
                    value={formData.weight.value}
                    onChange={handleWeightChange}
                    type="number"
                    className="h-12 rounded-xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-mono text-xs italic"
                  />
                  <Select
                    label="UNIT"
                    name="unit"
                    value={formData.weight.unit}
                    onChange={handleWeightChange}
                    options={weightUnits}
                    className="h-12 rounded-xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-black text-[10px] uppercase italic"
                  />
                </div>
              </Card>
            </section>
          </div>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <div className="p-2.5 bg-indigo-500 text-white rounded-xl shadow-lg">
                <Image size={18} />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Product Images</h2>
            </div>
            <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[3rem]">
              <div className="flex flex-wrap gap-4 mb-8">
                {formData.media.map((m, index) => (
                  <motion.div
                    key={index}
                    layoutId={`media-${index}`}
                    className="relative w-32 h-32 rounded-2xl overflow-hidden group border border-slate-200 dark:border-slate-700 shadow-lg"
                  >
                    <img src={m.preview || m.existingUrl} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveProductMedia(index)}
                      className="absolute inset-0 bg-rose-600/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-white"
                    >
                      <Trash2 size={24} />
                    </button>
                  </motion.div>
                ))}

                <button
                  type="button"
                  onClick={() => productMediaInputRef.current?.click()}
                  className="w-32 h-32 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-2 hover:border-purple-500 hover:bg-purple-500/5 transition-all group"
                >
                  <Upload className="text-slate-400 group-hover:text-purple-500 transition-colors" size={24} />
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic group-hover:text-purple-500 transition-colors">Add Image</span>
                </button>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleProductMediaUpload}
                  ref={productMediaInputRef}
                  className="hidden"
                />
              </div>
              <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex items-center gap-3">
                <ShieldCheck className="text-indigo-500" size={18} />
                <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest italic">All assets are encrypted and serialized upon uplink.</p>
              </div>
            </Card>
          </section>

          <section className="space-y-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-lg">
                <DollarSign size={18} />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Pricing & Financials</h2>
            </div>

            <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[3rem]">
              <div className={`grid grid-cols-1 ${formData.type === 'fixed' ? 'md:grid-cols-2' : ''} gap-8`}>
                <Input
                  label={formData.type === 'fixed' ? 'Selling Price' : 'Base Selling Price'}
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  type="number"
                  required
                  className="h-14 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-mono text-sm italic"
                  icon={<DollarSign className="w-5 h-5 text-emerald-500/50" />}
                />
                {formData.type === 'fixed' && (
                  <Input
                    label="Internal Cost Price"
                    name="costPrice"
                    value={formData.costPrice}
                    onChange={handleChange}
                    type="number"
                    className="h-14 rounded-2xl bg-slate-950/5 dark:bg-slate-950/50 border-none font-mono text-sm italic opacity-60"
                    icon={<Activity className="w-5 h-5 text-slate-400" />}
                  />
                )}
              </div>
              {formData.type !== 'fixed' && (
                <div className="mt-6 p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex items-center gap-3">
                  <Info className="text-blue-500" size={18} />
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest italic">
                    Costing for this architecture is derived automatically from its Bill of Materials (BOM).
                  </p>
                </div>
              )}
            </Card>
          </section>

          {formData.type === 'fixed' && (
            <section className="space-y-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg">
                  <Dna size={18} />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Product Variants</h2>
              </div>

              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[3rem]">
                <div className="space-y-6">
                  <AnimatePresence>
                    {formData.variants.map((variant, index) => (
                      <motion.div
                        key={variant.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-6 rounded-[2.5rem] bg-slate-950/5 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/50 relative group"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <Input
                            label="VAR-SKU"
                            name="sku"
                            value={variant.sku}
                            onChange={(e) => handleVariantChange(index, e)}
                            required
                            className="h-12 bg-white/40 dark:bg-slate-900/40 border-none rounded-xl text-[10px] font-black uppercase italic"
                          />
                          <Input
                            label="CHROMA"
                            name="color"
                            value={variant.color}
                            onChange={(e) => handleVariantChange(index, e)}
                            className="h-12 bg-white/40 dark:bg-slate-900/40 border-none rounded-xl text-[10px] font-black uppercase italic"
                          />
                          <Input
                            label="MATERIAL"
                            name="material"
                            value={variant.material}
                            onChange={(e) => handleVariantChange(index, e)}
                            className="h-12 bg-white/40 dark:bg-slate-900/40 border-none rounded-xl text-[10px] font-black uppercase italic"
                          />
                        </div>
                        <div className="mt-6 flex justify-between items-end">
                          <div className="flex gap-4">
                            <button
                              type="button"
                              onClick={() => document.getElementById(`variantImageUpload-${index}`)?.click()}
                              className="flex items-center gap-2 group/btn"
                            >
                              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 group-hover/btn:bg-indigo-500 group-hover/btn:text-white transition-all">
                                <Upload size={16} />
                              </div>
                              <span className="text-[8px] font-black text-slate-400 uppercase italic">Update Media</span>
                            </button>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleVariantImageUpload(index, e)}
                              className="hidden"
                              id={`variantImageUpload-${index}`}
                            />
                            {variant.media && (
                              <img src={(variant.media.preview || variant.media.existingUrl)} className="w-10 h-10 rounded-lg object-cover" alt="" />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(index)}
                            className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="w-full py-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] flex items-center justify-center gap-3 text-slate-400 hover:text-indigo-500 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group"
                  >
                    <PlusCircle size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                    <span className="text-[10px] font-black uppercase tracking-widest italic">Add New Variant</span>
                  </button>
                </div>
              </Card>
            </section>
          )}

          {formData.type === 'customizable' && (
            <section className="space-y-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-2.5 bg-purple-600 text-white rounded-xl shadow-lg">
                  <Settings size={18} />
                </div>
                <div className="flex flex-col">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Product Personalization</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic leading-none mt-1">Define what details your customers can customize</p>
                </div>
              </div>

              {/* Educational Help Card */}
              <Card className="p-8 bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/50 rounded-[2.5rem] border-2 border-dashed">
                <div className="flex gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 flex items-center justify-center shrink-0">
                    <Info className="text-indigo-600" size={32} />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-base font-black text-indigo-900 dark:text-indigo-100 uppercase italic tracking-widest">How Customization Works</h3>
                    <p className="text-xs text-indigo-800/70 dark:text-indigo-300/70 font-medium leading-relaxed max-w-2xl">
                      Customizable products act as templates. Instead of fixed colors or materials, you define "Personalized Properties" that an engineer or customer can choose later.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="p-4 bg-white/50 dark:bg-slate-900/50 rounded-2xl border border-indigo-200/50">
                        <span className="text-[10px] font-black text-indigo-600 uppercase italic tracking-widest block mb-1">Example A: Selectable</span>
                        <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                          Add a <span className="text-indigo-600 uppercase">Property</span> named "Fabric Type" and add <span className="text-indigo-600 uppercase">Options</span> like "Leather", "Velvet", and "Linen".
                        </p>
                      </div>
                      <div className="p-4 bg-white/50 dark:bg-slate-900/50 rounded-2xl border border-indigo-200/50">
                        <span className="text-[10px] font-black text-indigo-600 uppercase italic tracking-widest block mb-1">Example B: Numeric</span>
                        <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                          Add a <span className="text-indigo-600 uppercase">Property</span> named "Leg Height" with a <span className="text-indigo-600 uppercase">Range</span> of 5cm to 15cm.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl rounded-[3rem]">
                <div className="space-y-8">
                  <AnimatePresence>
                    {formData.configurableAttributes.map((attr, index) => (
                      <motion.div
                        key={attr.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-8 rounded-[2.5rem] bg-slate-950/5 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/50 relative group"
                      >
                        <button
                          type="button"
                          onClick={() => handleRemoveAttribute(index)}
                          className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                        >
                          <Trash2 size={16} />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                          <Input
                            label="PROPERTY NAME"
                            value={attr.name}
                            onChange={(e) => handleAttributeChange(index, 'name', e.target.value)}
                            placeholder="e.g., Fabric Material"
                            className="rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 font-black italic tracking-widest text-[10px] uppercase h-14"
                          />
                          <Select
                            label="SELECTION TYPE"
                            value={attr.type}
                            onChange={(e) => handleAttributeChange(index, 'type', e.target.value)}
                            options={attributeTypes}
                            className="rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 font-black italic tracking-widest text-[10px] uppercase h-14"
                          />
                          <Input
                            label="GUIDE DESCRIPTION"
                            value={attr.description}
                            onChange={(e) => handleAttributeChange(index, 'description', e.target.value)}
                            placeholder="Briefly explain this choice to the user"
                            className="rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 font-black italic tracking-widest text-[10px] uppercase h-14"
                          />
                        </div>

                        {attr.type === 'select' && (
                          <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Available Options</label>
                            <div className="flex flex-wrap gap-2 mb-4">
                              <AnimatePresence>
                                {(attr.options || []).map((opt, oIdx) => (
                                  <motion.span
                                    key={oIdx}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="px-4 py-2 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20 text-[10px] font-black flex items-center gap-2 group/opt shadow-sm"
                                  >
                                    {opt}
                                    <XCircle
                                      size={14}
                                      className="cursor-pointer hover:text-rose-500 transition-colors"
                                      onClick={() => handleRemoveOption(index, oIdx)}
                                    />
                                  </motion.span>
                                ))}
                              </AnimatePresence>
                            </div>
                            <div className="flex gap-3">
                              <Input
                                placeholder="Type an option and press Enter (e.g. Linen)..."
                                value={optionInputs[attr.id] || ''}
                                onChange={(e) => handleOptionInputChange(attr.id, e.target.value)}
                                className="flex-1 rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 h-14 font-bold text-xs"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddOption(index, attr.id);
                                  }
                                }}
                              />
                              <Button
                                type="button"
                                className="rounded-2xl bg-indigo-500 text-white h-14 px-8 font-black uppercase tracking-widest text-[10px]"
                                onClick={() => handleAddOption(index, attr.id)}
                              >
                                Add Option
                              </Button>
                            </div>
                          </div>
                        )}

                        {(attr.type === 'range' || attr.type === 'number') && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 bg-white/20 dark:bg-slate-900/20 rounded-3xl border border-white/10">
                            <Input
                              label="MINIMUM ALLOWED"
                              type="number"
                              value={attr.min}
                              onChange={(e) => handleAttributeChange(index, 'min', parseFloat(e.target.value) || 0)}
                              className="rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 h-12 font-mono"
                            />
                            <Input
                              label="MAXIMUM ALLOWED"
                              type="number"
                              value={attr.max}
                              onChange={(e) => handleAttributeChange(index, 'max', parseFloat(e.target.value) || 0)}
                              className="rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 h-12 font-mono"
                            />
                            {attr.type === 'range' && (
                              <Select
                                label="MEASUREMENT UNIT"
                                value={attr.unit}
                                onChange={(e) => handleAttributeChange(index, 'unit', e.target.value)}
                                options={dimensionUnits}
                                className="rounded-2xl border-none bg-white/50 dark:bg-slate-900/50 h-12"
                              />
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={handleAddAttribute}
                    className="w-full py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] flex items-center justify-center gap-4 text-slate-400 hover:text-purple-500 hover:border-purple-500 hover:bg-purple-500/5 transition-all group"
                  >
                    <PlusCircle size={24} className="group-hover:rotate-90 transition-transform duration-500" />
                    <span className="text-xs font-black uppercase tracking-widest italic tracking-[0.2em]">Add Customizable Personalization Property</span>
                  </button>
                </div>
              </Card>
            </section>
          )}


          {error && (
            <div className="p-8 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-4 animate-shake">
              <AlertCircle size={24} />
              <p className="text-[10px] font-black uppercase tracking-widest italic leading-relaxed">{error}</p>
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-end items-center gap-6 pt-8">
            <button
              type="submit"
              disabled={submitting}
              className="w-full md:w-auto px-16 py-6 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-[0.4em] italic rounded-[2rem] shadow-2xl flex items-center justify-center gap-4 group hover:scale-[1.02] active:scale-98 transition-all disabled:opacity-50 disabled:grayscale"
            >
              {submitting ? <LoadingSpinner size="sm" /> : <Save size={20} className="group-hover:translate-y-[-2px] transition-transform" />}
              Commit Requisition
            </button>
          </div>
        </form>
      </div>
    </div >
  );
};

export default ProductCatalogFormPage;