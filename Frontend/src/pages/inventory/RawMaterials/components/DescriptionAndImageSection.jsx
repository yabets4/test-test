// pages/InventoryManagement/components/DescriptionAndImageSection.jsx

import React, { useState, useEffect } from 'react';
import { Info, Image, Aperture } from 'lucide-react';
import ImageUploader from './ImageUploader';
import ImagePreview from './ImagePreview';

const DescriptionAndImageSection = ({ formData, handleChange }) => {
    const [preview, setPreview] = useState(
        typeof formData.image_url === 'string' ? formData.image_url : null
    );

    useEffect(() => {
        if (formData.image_url && typeof formData.image_url === 'string') {
            setPreview(formData.image_url);
        }
    }, [formData.image_url]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        handleChange({ target: { name: 'image_url', value: file } });
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result);
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-10">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl border border-emerald-500/20">
                    <Aperture size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
                        Visual Trace & Narrative
                    </h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Media Assets & Descriptive Flux</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-4">
                    <label
                        htmlFor="description"
                        className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-3 flex items-center gap-2"
                    >
                        <Info size={14} className="text-blue-500" /> Component Narrative
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description || ''}
                        onChange={handleChange}
                        rows="8"
                        placeholder="DEFINE MATERIAL ESSENCE AND DEPLOYMENT CONTEXT..."
                        className="mt-1 block w-full bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm p-8 focus:ring-4 ring-blue-500/10 focus:border-blue-500/50 text-sm font-bold italic transition-all duration-200 resize-none outline-none dark:text-gray-50 dark:placeholder-gray-500"
                    />
                </div>

                <div className="space-y-6">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1 flex items-center gap-2">
                        <Image size={14} className="text-emerald-500" /> Visual Verification
                    </label>
                    <div className="p-8 bg-slate-900/5 dark:bg-white/5 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-700/50 flex flex-col items-center justify-center min-h-[300px] group hover:border-emerald-500/50 transition-all">
                        <ImageUploader onFileChange={handleFileChange} />
                        <div className="mt-6 w-full max-w-[200px] aspect-square rounded-[2rem] overflow-hidden shadow-2xl ring-4 ring-white dark:ring-slate-800 relative group-hover:scale-110 transition-transform duration-500">
                            <ImagePreview previewUrl={preview} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DescriptionAndImageSection;