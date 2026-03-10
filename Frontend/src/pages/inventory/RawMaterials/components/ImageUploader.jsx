// pages/InventoryManagement/components/ImageUploader.jsx

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, UploadCloud, AlertTriangle, X, CheckCircle, Zap } from 'lucide-react';
import Alert from '../../../../components/ui/Alert';

const ImageUploader = ({ onFileChange }) => {
  const [alertState, setAlertState] = useState({ visible: false, message: '', type: 'error' });
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const isImage = file.type && file.type.startsWith('image/')
      || /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i.test(file.name);

    if (!isImage) {
      setAlertState({ visible: true, message: 'Incompatible essence detected. Upload visual matrix only.', type: 'error' });
      e.target.value = '';
      setFileName("");
      return;
    }

    setFileName(file.name);
    onFileChange(e);
  };

  return (
    <div className="mb-8 w-full max-w-2xl">
      <AnimatePresence>
        {alertState.visible && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4"
          >
            <Alert
              type={alertState.type}
              message={alertState.message}
              onClose={() => setAlertState({ ...alertState, visible: false })}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-3 flex items-center gap-2">
        <Image size={12} className="text-blue-500" /> VISUAL VERIFICATION ASSET
      </label>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFileChange({ target: { files: e.dataTransfer.files } }); }}
        className={`relative group h-48 border-2 border-dashed rounded-[2.5rem] transition-all duration-500 flex flex-col items-center justify-center overflow-hidden
          ${dragActive ? 'bg-blue-600/10 border-blue-500 scale-[1.02]' : 'bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700/50 hover:border-blue-500/50'}
        `}
      >
        <div className="absolute top-[-20px] right-[-20px] p-12 bg-blue-500/5 rounded-full blur-2xl group-hover:scale-110 transition-transform" />

        <input
          id="image_url"
          name="image_url"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 opacity-0 cursor-pointer z-10"
        />

        <div className="flex flex-col items-center gap-3">
          <div className={`p-4 rounded-2xl shadow-xl transition-all duration-500 ${fileName ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-800 text-blue-600 group-hover:scale-110'}`}>
            {fileName ? <CheckCircle size={28} /> : <UploadCloud size={28} />}
          </div>
          <div className="text-center">
            <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest italic mb-1">
              {fileName ? fileName.toUpperCase() : 'Initiate Asset Scan'}
            </p>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60">
              {fileName ? 'Ready for deployment' : 'Drop subject here or click to query'}
            </p>
          </div>
        </div>

        {fileName && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20"
          >
            <Zap size={10} className="text-emerald-500 animate-pulse" />
            <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">SIGNAL ACQUIRED</span>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;