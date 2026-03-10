import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save,
  XCircle,
  Wrench,
  Hash,
  Tag,
  Factory,
  DollarSign,
  Calendar,
  MapPin,
  Info,
  Clipboard,
  Image as ImageIcon,
  User,
  Settings,
  Clock,
  Upload,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Zap,
  Box,
  FileText
} from 'lucide-react';
import { useTool, useCreateTool, useUpdateTool, useToolsLookup } from '../../inventory/hooks/useToolsMachinery';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';

const toolMachineTypes = [
  { value: 'Machining', label: 'Machining Equipment' },
  { value: 'Hand Tool/Power Tool', label: 'Hand Tool / Power Tool' },
  { value: 'Testing Equipment', label: 'Testing Equipment' },
  { value: 'Material Handling', label: 'Material Handling Equipment' },
  { value: 'Welding Equipment', label: 'Welding Equipment' },
  { value: 'Assembly Tools', label: 'Assembly Tools' },
  { value: 'Safety Equipment', label: 'Safety Equipment' },
  { value: 'Other', label: 'Other' },
];

const toolMachineStatuses = [
  { value: 'Operational', label: 'Operational' },
  { value: 'Under Maintenance', label: 'Under Maintenance' },
  { value: 'Out of Service', label: 'Out of Service' },
  { value: 'Retired', label: 'Retired' },
];

const ToolMachineFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const { data: toolData, isLoading: isLoadingTool, isError: isToolError } = useTool(id);
  const { data: lookupData, isLoading: isLookupLoading } = useToolsLookup();
  const createToolMutation = useCreateTool();
  const updateToolMutation = useUpdateTool();

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    serialNumber: '',
    manufacturer: '',
    modelNumber: '',
    purchaseDate: '',
    cost: '',
    status: 'Operational',
    location: '',
    lastMaintenanceDate: '',
    nextMaintenanceDate: '',
    assignedTo: '',
    notes: '',
    imageUrl: '',
    imageFile: null,
  });

  const [errors, setErrors] = useState({});
  const [alertState, setAlertState] = useState(null);

  useEffect(() => {
    if (isEditing && toolData) {
      setFormData({
        assetId: toolData.asset_id || '',
        name: toolData.name || '',
        type: toolData.type || '',
        serialNumber: toolData.serial_number || '',
        manufacturer: toolData.manufacturer || '',
        modelNumber: toolData.model_number || '',
        purchaseDate: toolData.purchase_date ? toolData.purchase_date.split('T')[0] : '',
        cost: toolData.cost || '',
        status: toolData.status || 'Operational',
        location: toolData.location || '',
        lastMaintenanceDate: toolData.last_maintenance_date ? toolData.last_maintenance_date.split('T')[0] : '',
        nextMaintenanceDate: toolData.next_maintenance_date ? toolData.next_maintenance_date.split('T')[0] : '',
        assignedTo: toolData.assigned_to || '',
        notes: toolData.notes || '',
        imageUrl: toolData.image_src || toolData.image_url || '',
        imageFile: null,
      });
    }
  }, [isEditing, toolData]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      if (files && files[0]) {
        const file = files[0];
        const isImage = (file.type && file.type.startsWith('image/')) || /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(file.name);
        if (!isImage) {
          setAlertState({ type: 'error', title: 'File Validation Error', message: 'Visual data must be in a supported image format (JPG, PNG, WEBP).' });
          return;
        }
        setFormData(prev => ({ ...prev, imageFile: file, imageUrl: URL.createObjectURL(file) }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value }));
    }
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    let newErrors = {};
    const required = ['name', 'type', 'cost', 'status', 'location', 'serialNumber', 'manufacturer', 'modelNumber', 'purchaseDate', 'lastMaintenanceDate', 'nextMaintenanceDate', 'assignedTo'];
    required.forEach(field => {
      if (!formData[field] && formData[field] !== 0) newErrors[field] = 'Required parameter.';
    });
    if (!formData.imageUrl && !formData.imageFile) newErrors.image = 'Visual signature required.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length) {
      setAlertState({ type: 'error', title: 'Calibration Error', message: 'Incomplete parameter set. Please stabilize all fields.' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const dataToSend = new FormData();
    if (isEditing) dataToSend.append('asset_id', formData.assetId || toolData?.asset_id);
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'imageFile' && value) dataToSend.append('image', value);
      else if (key !== 'imageUrl' && key !== 'imageFile' && key !== 'assetId') {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        if (value !== '') dataToSend.append(snakeKey, value);
      }
    });

    try {
      if (isEditing) await updateToolMutation.mutateAsync({ id, data: dataToSend });
      else await createToolMutation.mutateAsync(dataToSend);
      setAlertState({ type: 'success', title: 'Registry Updated', message: `Asset node ${isEditing ? 're-calibrated' : 'synchronized'} successfully.` });
      setTimeout(() => navigate('/inventory/tools-machinery'), 800);
    } catch (err) {
      setAlertState({ type: 'error', title: 'Sync Failure', message: err.message || 'Node rejection by database engine.' });
    }
  };

  if ((isEditing && isLoadingTool) || isLookupLoading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="relative w-24 h-24 mb-6">
        <LoadingSpinner size="lg" className="text-blue-500" />
        <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Initializing Data Stream...</p>
    </div>
  );

  const inputStyles = "w-full px-5 py-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-700/50 backdrop-blur-md text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-bold italic text-sm";
  const labelStyles = "text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 pl-1 mb-2 flex items-center gap-2";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-100/30 to-transparent dark:from-slate-800/40 pointer-events-none z-0"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-6xl">

        {alertState && (
          <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] w-full max-w-xl px-4">
            <Alert
              type={alertState.type}
              title={alertState.title}
              message={alertState.message}
              onClose={() => setAlertState(null)}
            />
          </div>
        )}

        {/* Header Block */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl text-white ring-4 ring-blue-500/10">
              <Settings size={30} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">
                {isEditing ? 'Node' : 'New'} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">{isEditing ? 'Recalibration' : 'Integration'}</span>
              </h1>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest italic border border-blue-200 dark:border-blue-800/50">
                  {isEditing ? 'ID: ' + id : 'Asset Definition'}
                </span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">Registry Input Layer</span>
              </div>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/inventory/tools-machinery')}
            className="px-6 py-3 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 rounded-2xl shadow-lg text-slate-500 font-black uppercase text-[10px] tracking-widest italic flex items-center gap-3"
          >
            <XCircle size={18} /> Abort Operation
          </motion.button>
        </header>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Left Wing: Visual & Identity */}
          <div className="lg:col-span-4 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
              <label className={labelStyles}><ImageIcon size={14} /> Visual Signature</label>
              <div className="relative group mb-6">
                <div className="aspect-square bg-slate-100 dark:bg-slate-900 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden transition-all group-hover:border-blue-500/50">
                  {formData.imageUrl ? (
                    <img src={formData.imageUrl} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center opacity-20 group-hover:opacity-40 transition-opacity">
                      <Upload size={48} className="mx-auto mb-4" />
                      <p className="text-[9px] font-black uppercase tracking-widest">Awaiting Capture</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 p-3 bg-blue-600 rounded-2xl text-white shadow-xl shadow-blue-500/40 group-hover:scale-110 transition-transform">
                  <Upload size={18} />
                </div>
              </div>
              {errors.image && <p className="text-[10px] font-bold text-rose-500 uppercase mt-2 italic px-2">{errors.image}</p>}
            </motion.div>

            <div className="bg-blue-600/5 dark:bg-blue-600/10 border border-blue-500/20 p-8 rounded-[2.5rem] relative overflow-hidden">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-2.5 bg-blue-500 rounded-xl text-white">
                  <Zap size={18} />
                </div>
                <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">System Alert</h4>
              </div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-relaxed uppercase italic">Every asset node requires a unique serial signature and photographic evidence for registry stabilization.</p>
            </div>
          </div>

          {/* Right Wing: Parameters */}
          <div className="lg:col-span-8 space-y-10">

            {/* Section: Core Parameters */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 p-10 rounded-[3rem] shadow-2xl"
            >
              <header className="flex items-center gap-4 mb-10 border-b border-slate-100 dark:border-slate-700/50 pb-6">
                <div className="p-3 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-500/20">
                  <Box size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Core Specifications</h3>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className={labelStyles}><Wrench size={14} /> Item Designation</label>
                  <input name="name" value={formData.name} onChange={handleChange} placeholder="e.g. CNC Orbital Miller" className={inputStyles} />
                  {errors.name && <p className="text-[9px] font-bold text-rose-500 uppercase mt-1 italic pl-1">{errors.name}</p>}
                </div>
                <div>
                  <label className={labelStyles}><Tag size={14} /> Classification</label>
                  <select name="type" value={formData.type} onChange={handleChange} className={inputStyles}>
                    <option value="">Select Engine Type</option>
                    {toolMachineTypes.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                  {errors.type && <p className="text-[9px] font-bold text-rose-500 uppercase mt-1 italic pl-1">{errors.type}</p>}
                </div>
                <div>
                  <label className={labelStyles}><Hash size={14} /> Serial Signature</label>
                  <input name="serialNumber" value={formData.serialNumber} onChange={handleChange} placeholder="UNI-X-9000-Z" className={inputStyles} />
                  {errors.serialNumber && <p className="text-[9px] font-bold text-rose-500 uppercase mt-1 italic pl-1">{errors.serialNumber}</p>}
                </div>
                <div>
                  <label className={labelStyles}><Factory size={14} /> Source Fabricator</label>
                  <input name="manufacturer" value={formData.manufacturer} onChange={handleChange} placeholder="Global Tooling Corp" className={inputStyles} />
                  {errors.manufacturer && <p className="text-[9px] font-bold text-rose-500 uppercase mt-1 italic pl-1">{errors.manufacturer}</p>}
                </div>
              </div>
            </motion.div>

            {/* Section: Operational Dynamics */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 p-10 rounded-[3rem] shadow-2xl"
            >
              <header className="flex items-center gap-4 mb-10 border-b border-slate-100 dark:border-slate-700/50 pb-6">
                <div className="p-3 bg-indigo-500 rounded-2xl text-white shadow-lg shadow-indigo-500/20">
                  <Activity size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Operational Dynamics</h3>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div>
                  <label className={labelStyles}><ShieldAlert size={14} /> Health Status</label>
                  <select name="status" value={formData.status} onChange={handleChange} className={inputStyles}>
                    {toolMachineStatuses.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyles}><MapPin size={14} /> Deployment Zone</label>
                  <select name="location" value={formData.location} onChange={handleChange} className={inputStyles}>
                    <option value="">Select Location</option>
                    {(lookupData?.locations || []).map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyles}><User size={14} /> Lead Operator</label>
                  <select name="assignedTo" value={formData.assignedTo} onChange={handleChange} className={inputStyles}>
                    <option value="">Unassigned</option>
                    {(lookupData?.employees || []).map(e => <option key={e.employee_id} value={e.employee_id}>{e.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className={labelStyles}><Clock size={14} /> Last Maintenance</label>
                  <input type="date" name="lastMaintenanceDate" value={formData.lastMaintenanceDate} onChange={handleChange} className={inputStyles} />
                </div>
                <div>
                  <label className={labelStyles}><Calendar size={14} /> Next Scheduled Sync</label>
                  <input type="date" name="nextMaintenanceDate" value={formData.nextMaintenanceDate} onChange={handleChange} className={inputStyles} />
                </div>
              </div>
            </motion.div>

            {/* Section: Financial & Archive */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 p-10 rounded-[3rem] shadow-2xl"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <label className={labelStyles}><DollarSign size={14} /> Acquisition Capital ($)</label>
                  <input type="number" name="cost" value={formData.cost} onChange={handleChange} step="0.01" className={inputStyles} />
                </div>
                <div>
                  <label className={labelStyles}><Calendar size={14} /> Acquisition Date</label>
                  <input type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} className={inputStyles} />
                </div>
              </div>
              <div>
                <label className={labelStyles}><FileText size={14} /> Operational Narrative</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="4"
                  className={`${inputStyles} resize-none`}
                  placeholder="Enter detailed asset behavior or historical markers..."
                />
              </div>
            </motion.div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-6 pt-10">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={createToolMutation.isPending || updateToolMutation.isPending}
                className="px-12 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase text-sm tracking-[0.2em] italic rounded-2xl shadow-2xl shadow-blue-500/20 flex items-center gap-4 disabled:opacity-50"
              >
                {(createToolMutation.isPending || updateToolMutation.isPending) ? <LoadingSpinner size="sm" /> : <Save size={20} />}
                <span>{isEditing ? 'Re-Calibrate Registry' : 'Synchronize Node'}</span>
              </motion.button>
            </div>
          </div>

        </form>
      </main>
    </div>
  );
};

// Simple icon for placeholder
const Activity = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

export default ToolMachineFormPage;