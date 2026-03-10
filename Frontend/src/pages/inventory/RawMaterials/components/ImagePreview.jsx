// pages/InventoryManagement/components/ImagePreview.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { Image, Maximize2, Zap } from 'lucide-react';

const ImagePreview = ({ previewUrl }) => {
  if (!previewUrl) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-8 space-y-4"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
          <Image size={16} />
        </div>
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic leading-none">Visual Verification Scan</h3>
      </div>

      <div className="relative group w-full sm:max-w-md aspect-video rounded-[2.5rem] overflow-hidden bg-slate-100 dark:bg-slate-900/50 border border-white dark:border-slate-700 shadow-2xl transition-all duration-700 hover:shadow-blue-500/10">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10" />

        <img
          src={previewUrl}
          alt="Preview"
          className="object-contain w-full h-full p-4 transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/600x400/1E293B/4F46E5?text=SCAN+FAILURE';
            e.target.className += ' p-8 opacity-50 contrast-50';
          }}
        />

        <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
          <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl border border-white/20 text-white shadow-xl cursor-not-allowed">
            <Maximize2 size={20} />
          </div>
        </div>

        <div className="absolute bottom-6 left-6 z-20 flex items-center gap-2 px-3 py-1.5 bg-slate-950/80 backdrop-blur-xl rounded-xl border border-white/10">
          <Zap size={12} className="text-blue-500 animate-pulse" />
          <span className="text-[8px] font-black text-white uppercase tracking-widest italic">REAL-TIME PREVIEW ACTIVE</span>
        </div>
      </div>
    </motion.div>
  );
};

export default ImagePreview;