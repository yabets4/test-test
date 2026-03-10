import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  UploadCloud, FileText, XCircle, Tag, Layers, Package, ArrowLeft,
  Sparkles, Info, CheckCircle, FileUp, Boxes, Ruler, Box,
  ImageIcon, Trash2, Zap, AlertCircle, ChevronRight, Monitor
} from 'lucide-react';
import { useCreateDesign, useDesign, useUpdateDesign } from '../hooks/useDesigns';
import { useProductsList } from '../hooks/useProducts';

const designTemplateTypes = [
  { value: 'Interior Style', label: 'Interior Style' },
  { value: 'Component Design', label: 'Component Design' },
  { value: 'Material Palette', label: 'Material Palette' },
  { value: 'Functional Layout', label: 'Functional Layout' },
];

const designTemplateStatuses = [
  { value: 'Active', label: 'Active' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Pending', label: 'Pending Approval' },
  { value: 'Archived', label: 'Archived' },
];

const DesignUploadPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { id: paramId } = useParams();
  const isEditMode = !!paramId;

  const { data: designQuery, isLoading: designLoading, isError: designError } = useDesign(paramId);
  const updateDesign = useUpdateDesign();
  const createDesign = useCreateDesign();
  const { data: productsData, isLoading: productsLoading } = useProductsList();

  const [newUpload, setNewUpload] = useState({
    name: '',
    description: '',
    type: 'Interior Style',
    status: 'Draft',
    tags: '',
    applicableProducts: '',
    version: '1.0',
    lastUpdated: new Date().toISOString().split('T')[0],
    productId: '',
    arModel: null,     // .glb
    arModelIos: null,  // .usdz
    sourceFile: null,  // .skp, .obj, .fbx, etc.
    images: [],        // image/*
  });

  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    if (designLoading || designError) return;
    const d = designQuery && (designQuery.data || designQuery) ? (designQuery.data || designQuery) : null;
    if (!d) return;
    setNewUpload(prev => ({
      ...prev,
      name: d.name || prev.name,
      description: d.description || prev.description,
      type: d.type || prev.type,
      status: d.status || prev.status,
      version: d.version || prev.version,
      lastUpdated: d.lastUpdated || prev.lastUpdated,
      tags: d.tags ? (Array.isArray(d.tags) ? d.tags.join(', ') : d.tags) : prev.tags,
      applicableProducts: d.applicableProducts ? (Array.isArray(d.applicableProducts) ? d.applicableProducts.join(', ') : d.applicableProducts) : prev.applicableProducts,
      applicableProducts: d.applicableProducts ? (Array.isArray(d.applicableProducts) ? d.applicableProducts.join(', ') : d.applicableProducts) : prev.applicableProducts,

      // Populate specialized files if they exist (as { existingUrl: '...' } objects)
      arModel: d.ar_glb_url ? { existingUrl: d.ar_glb_url, name: d.ar_glb_url.split('/').pop() } : prev.arModel,
      arModelIos: d.ar_usdz_url ? { existingUrl: d.ar_usdz_url, name: d.ar_usdz_url.split('/').pop() } : prev.arModelIos,
      sourceFile: d.source_file_url ? { existingUrl: d.source_file_url, name: d.source_file_url.split('/').pop() } : prev.sourceFile,

      // Handle images (legacy media field vs new image_urls)
      images: d.image_urls ? d.image_urls.map(u => ({ existingUrl: u })) : (d.image_url ? [{ existingUrl: d.image_url }] : prev.images),
    }));
  }, [isEditMode, designLoading, designError, designQuery, paramId]);

  const products = (productsData && (productsData.data || productsData)) || [];
  const productOptions = Array.isArray(products)
    ? products.map(p => ({ value: p.product_id || p.productId || p.id, label: `${p.product_name || p.name || ''} ${p.product_id ? `(${p.product_id})` : ''}` }))
    : [];

  const handleSelectChange = (e) => {
    const { value } = e.target;
    setNewUpload(prev => ({ ...prev, productId: value }));
  };

  const handleGenericChange = (e) => {
    const { name, value } = e.target;
    setNewUpload(prev => ({ ...prev, [name]: value }));
  };

  const handleZoneDrop = (e, field) => {
    e.preventDefault();
    e.stopPropagation();
    processFiles(e.dataTransfer.files, field);
  };

  const handleZoneChange = (e, field) => {
    processFiles(e.target.files, field);
  };

  const processFiles = (files, field) => {
    setError(null);
    setSuccessMessage('');
    const validFiles = Array.from(files);

    // For single-file fields, take only the first one
    if (['arModel', 'arModelIos', 'sourceFile'].includes(field)) {
      if (validFiles.length > 0) {
        const file = validFiles[0];
        const reader = new FileReader();
        reader.onloadend = () => {
          setNewUpload(prev => ({ ...prev, [field]: { file, dataURL: reader.result, name: file.name, size: file.size } }));
        };
        reader.readAsDataURL(file);
      }
      return;
    }

    // For images, append to existing
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewUpload(prev => ({
          ...prev,
          images: [...prev.images, { file, dataURL: reader.result, name: file.name, size: file.size }]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveFile = (field, index = null) => {
    if (index !== null && field === 'images') {
      setNewUpload(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    } else {
      setNewUpload(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = async (e, forcedStatus = null) => {
    e.preventDefault();
    setIsUploading(true);
    setError(null);
    setSuccessMessage('');

    if (!newUpload.name) {
      setError('Architectural name is required.');
      setIsUploading(false);
      return;
    }

    try {
      const fd = new FormData();
      fd.append('name', newUpload.name);
      fd.append('description', newUpload.description);
      fd.append('type', newUpload.type);
      // specific status check
      fd.append('status', forcedStatus || newUpload.status);
      fd.append('version', newUpload.version);
      fd.append('lastUpdated', newUpload.lastUpdated);
      if (newUpload.productId) fd.append('productId', newUpload.productId);

      (newUpload.tags || '').split(',').map(t => t.trim()).filter(Boolean).forEach(t => fd.append('tags[]', t));
      fd.append('applicableProducts', JSON.stringify((newUpload.applicableProducts || '').split(',').map(s => s.trim()).filter(Boolean)));

      // Append categorized files
      if (newUpload.arModel?.file) fd.append('ar_model', newUpload.arModel.file);
      if (newUpload.arModelIos?.file) fd.append('ar_model_ios', newUpload.arModelIos.file);
      if (newUpload.sourceFile?.file) fd.append('source_file', newUpload.sourceFile.file);

      newUpload.images.forEach(f => { if (f.file) fd.append('images', f.file); });

      if (isEditMode) {
        await updateDesign.mutateAsync({ id: paramId, data: fd });
      } else {
        await createDesign.mutateAsync(fd);
      }

      setSuccessMessage('Architectural record synchronized successfully.');
      setTimeout(() => navigate('/product/design-library'), 1500);
    } catch (err) {
      setError(err.message || 'Transmission failure. Please re-initiate synchronization.');
    } finally {
      setIsUploading(false);
    }
  };

  const preventDefaults = (e) => { e.preventDefault(); e.stopPropagation(); };

  if (isEditMode && designLoading) return <div className="min-h-screen flex items-center justify-center font-outfit"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit italic-none">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            <button onClick={() => navigate('/product/design-library')} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-500 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <UploadCloud className="w-3 h-3 text-indigo-500" />
              {isEditMode ? 'Refine Asset' : 'Asset Ingestion'}
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            {isEditMode ? 'Modify Architecture' : 'Forge New Design'}
            <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Synchronizing high-fidelity visual constructs to the design vault.</p>
        </motion.div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start italic-none">
        {/* Left Column: Information */}
        <div className="lg:col-span-7 space-y-8">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-indigo-500/5 pointer-events-none" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3 relative z-10">
              <Info className="w-5 h-5 text-indigo-500" />
              Structural Metadata
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              <Input
                label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Architectural Name</span>}
                name="name"
                value={newUpload.name}
                onChange={handleGenericChange}
                placeholder="e.g., PRECISION-BOM-ALPHA"
                required
                className="rounded-2xl border-2 h-12"
              />
              <Select
                label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Classification</span>}
                name="type"
                value={newUpload.type}
                onChange={handleGenericChange}
                options={designTemplateTypes}
                required
                className="rounded-2xl border-2"
              />
              <Select
                label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Lifecycle Status</span>}
                name="status"
                value={newUpload.status}
                onChange={handleGenericChange}
                options={designTemplateStatuses}
                required
                className="rounded-2xl border-2"
              />
              <Input
                label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mutation Ref</span>}
                name="version"
                value={newUpload.version}
                onChange={handleGenericChange}
                placeholder="1.0.0"
                className="rounded-2xl border-2 h-12"
              />
              <div className="md:col-span-2">
                <Select
                  label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Architecture</span>}
                  name="productId"
                  value={newUpload.productId}
                  onChange={handleSelectChange}
                  options={[{ value: '', label: 'Global Applicability' }, ...(productOptions || [])]}
                  placeholder={productsLoading ? 'Synchronizing products...' : 'Select associated component'}
                  icon={<Package className="w-5 h-5 text-gray-400" />}
                  disabled={productsLoading}
                  className="rounded-2xl border-2"
                />
              </div>
              <div className="md:col-span-2">
                <Input
                  label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Vision Statement</span>}
                  name="description"
                  value={newUpload.description}
                  onChange={handleGenericChange}
                  placeholder="Document the architectural intent and visual standards..."
                  type="textarea"
                  className="rounded-3xl border-2 min-h-[120px]"
                />
              </div>
              <Input
                label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Semantic Tags (CSV)</span>}
                name="tags"
                value={newUpload.tags}
                onChange={handleGenericChange}
                placeholder="modern, industrial, high-poly"
                className="rounded-2xl border-2 h-12"
                icon={<Tag className="w-5 h-5 text-gray-400" />}
              />
              <Input
                label={<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Applicable Scopes (CSV)</span>}
                name="applicableProducts"
                value={newUpload.applicableProducts}
                onChange={handleGenericChange}
                placeholder="Living Room, Luxury Suite"
                className="rounded-2xl border-2 h-12"
                icon={<Layers className="w-5 h-5 text-gray-400" />}
              />
            </div>
          </Card>
        </div>

        {/* Right Column: Asset Ingestion */}
        <div className="lg:col-span-5 space-y-8">
          {/* Asset Ingestion Zones */}
          <div className="lg:col-span-5 space-y-6">

            {/* 1. Source File Zone */}
            <Card className="p-6 rounded-[2rem] bg-slate-900 border-2 border-slate-800 shadow-xl overflow-hidden group">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-black text-white flex items-center gap-2">
                  <Box className="w-4 h-4 text-blue-500" /> Source File (.skp, .obj)
                </h2>
                {newUpload.sourceFile && (
                  <button type="button" onClick={() => handleRemoveFile('sourceFile')} className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {!newUpload.sourceFile ? (
                <div
                  className="border-2 border-dashed border-slate-700 rounded-2xl p-6 text-center hover:bg-white/5 transition-colors cursor-pointer"
                  onDrop={(e) => handleZoneDrop(e, 'sourceFile')}
                  onDragOver={preventDefaults}
                  onClick={() => document.getElementById('source-upload').click()}
                >
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Drop Source File</p>
                  <input id="source-upload" type="file" accept=".skp,.obj,.fbx,.stl" onChange={(e) => handleZoneChange(e, 'sourceFile')} className="hidden" />
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Box className="w-8 h-8 text-blue-400" />
                  <div className="min-w-0">
                    <p className="text-xs font-black text-white truncate">{newUpload.sourceFile.name}</p>
                    <p className="text-[10px] text-blue-300 font-bold uppercase tracking-wider">Source Master</p>
                  </div>
                </div>
              )}
            </Card>

            {/* 2. AR Models Zone */}
            <div className="grid grid-cols-2 gap-4">
              {/* Android GLB */}
              <Card className="p-4 rounded-[2rem] bg-indigo-900/40 border-2 border-indigo-500/20 shadow-xl overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-[10px] font-black text-white uppercase tracking-wider">Android AR (.glb)</h2>
                  {newUpload.arModel && <button type="button" onClick={() => handleRemoveFile('arModel')} className="text-rose-400 hover:text-rose-300"><Trash2 className="w-3 h-3" /></button>}
                </div>
                {!newUpload.arModel ? (
                  <div
                    className="border-2 border-dashed border-indigo-500/30 rounded-xl p-4 text-center hover:bg-indigo-500/20 transition-colors cursor-pointer h-24 flex items-center justify-center"
                    onDrop={(e) => handleZoneDrop(e, 'arModel')}
                    onDragOver={preventDefaults}
                    onClick={() => document.getElementById('glb-upload').click()}
                  >
                    <Boxes className="w-6 h-6 text-indigo-400" />
                    <input id="glb-upload" type="file" accept=".glb" onChange={(e) => handleZoneChange(e, 'arModel')} className="hidden" />
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-center">
                    <p className="text-[10px] font-bold text-indigo-200 truncate">{newUpload.arModel.name}</p>
                  </div>
                )}
              </Card>

              {/* iOS USDZ */}
              <Card className="p-4 rounded-[2rem] bg-sky-900/40 border-2 border-sky-500/20 shadow-xl overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-[10px] font-black text-white uppercase tracking-wider">iOS AR (.usdz)</h2>
                  {newUpload.arModelIos && <button type="button" onClick={() => handleRemoveFile('arModelIos')} className="text-rose-400 hover:text-rose-300"><Trash2 className="w-3 h-3" /></button>}
                </div>
                {!newUpload.arModelIos ? (
                  <div
                    className="border-2 border-dashed border-sky-500/30 rounded-xl p-4 text-center hover:bg-sky-500/20 transition-colors cursor-pointer h-24 flex items-center justify-center"
                    onDrop={(e) => handleZoneDrop(e, 'arModelIos')}
                    onDragOver={preventDefaults}
                    onClick={() => document.getElementById('usdz-upload').click()}
                  >
                    <Ruler className="w-6 h-6 text-sky-400" />
                    <input id="usdz-upload" type="file" accept=".usdz" onChange={(e) => handleZoneChange(e, 'arModelIos')} className="hidden" />
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-sky-500/20 border border-sky-500/30 text-center">
                    <p className="text-[10px] font-bold text-sky-200 truncate">{newUpload.arModelIos.name}</p>
                  </div>
                )}
              </Card>
            </div>

            {/* 3. Renderings / Images Zone */}
            <Card className="p-6 rounded-[2rem] bg-indigo-600 border-0 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:scale-110 transition-transform duration-700" />
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" /> Visual Gallery
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-black text-white">{newUpload.images.length}</span>
                </div>

                <div
                  className="border-2 border-dashed border-white/30 rounded-2xl p-8 text-center hover:bg-white/10 transition-colors cursor-pointer mb-6"
                  onDrop={(e) => handleZoneDrop(e, 'images')}
                  onDragOver={preventDefaults}
                  onClick={() => document.getElementById('img-upload').click()}
                >
                  <UploadCloud className="w-8 h-8 text-white mx-auto mb-2" />
                  <p className="text-xs font-bold text-white uppercase tracking-widest">Add Renders</p>
                  <input id="img-upload" type="file" multiple accept="image/*" onChange={(e) => handleZoneChange(e, 'images')} className="hidden" />
                </div>

                <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
                  {newUpload.images.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-white/10 border border-white/5">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded-lg bg-black/20 flex-shrink-0 overflow-hidden">
                          <img src={file.dataURL || file.existingUrl} className="w-full h-full object-cover" alt="" />
                        </div>
                        <span className="text-[10px] font-bold text-white truncate">{file.name || 'Image'}</span>
                      </div>
                      <button type="button" onClick={() => handleRemoveFile('images', idx)} className="p-1 rounded bg-rose-500/20 text-rose-200 hover:bg-rose-500 hover:text-white"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Status Notifications */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 rounded-[2.5rem] bg-rose-500/10 border-2 border-rose-500/20 text-rose-600 flex items-center gap-4">
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                <p className="text-xs font-black uppercase tracking-widest leading-relaxed">{error}</p>
              </motion.div>
            )}
            {successMessage && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 rounded-[2.5rem] bg-emerald-500/10 border-2 border-emerald-500/20 text-emerald-600 flex items-center gap-4">
                <CheckCircle className="w-6 h-6 flex-shrink-0" />
                <p className="text-xs font-black uppercase tracking-widest leading-relaxed">{successMessage}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <Card className="p-8 rounded-[3rem] bg-slate-900 border-0 shadow-2xl relative overflow-hidden group italic-none">
            <div className="relative z-10 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Monitor className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-white/60">Execution Matrix</span>
                </div>
                <Zap className="w-5 h-5 text-amber-500 animate-pulse" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button type="button" variant="secondary" onClick={() => navigate('/product/design-library')} disabled={isUploading} className="h-14 rounded-2xl bg-white/5 border-2 border-white/10 text-white hover:bg-white/10 font-bold uppercase tracking-widest text-xs">
                  Cancel
                </Button>
                <div className="flex gap-2">
                  <Button type="submit" disabled={isUploading} className="flex-1 h-14 rounded-2xl bg-slate-700 hover:bg-slate-600 text-white font-black uppercase tracking-widest text-[10px] shadow-xl">
                    {isUploading ? <LoadingSpinner size="sm" /> : <Layers className="w-4 h-4 mr-2" />}
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    onClick={(e) => handleSubmit(e, 'Pending')}
                    disabled={isUploading || isEditMode && newUpload.status !== 'Draft'}
                    className="flex-1 h-14 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-500/20"
                  >
                    {isUploading ? <LoadingSpinner size="sm" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Submit for Review
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
};

export default DesignUploadPage;