import React from 'react';
import { API_HOST } from '../../../../baseApi';
import Card from '../../../../components/ui/Card';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/input';
import { GraduationCap, Book, Award, Plus, Minus, Calendar, FileText } from 'lucide-react';

const SkillsAndCertificationsForm = ({
    formData,
    handleChange,
    handleArrayChange,
    addArrayItem,
    removeArrayItem,
    handleAddSkill,
    handleRemoveSkill
}) => {

    const isImageUrl = (u) => typeof u === 'string' && /\.(jpeg|jpg|gif|png|svg)(?:\?|$)/i.test(u.toLowerCase());
    const getFileNameFromUrl = (u) => {
        if (!u) return '';
        if (typeof u === 'string') {
            try { return decodeURIComponent(u.split('/').pop().split('?')[0]); } catch (e) { return u; }
        }
        if (typeof u === 'object' && u.path) return u.path.split('/').pop();
        return String(u);
    };

    return (
        <Card className="p-10 rounded-[2.5rem] shadow-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <h2 className="text-2xl font-black mb-10 text-zinc-900 dark:text-zinc-50 flex items-center gap-4 tracking-tight">
                <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20 shadow-sm">
                    <GraduationCap size={24} className="text-purple-600 dark:text-purple-400" />
                </div>
                Growth & Expertise
            </h2>

            {/* Skills Section */}
            <div className="mb-12">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-400 mb-6 flex items-center gap-3">
                    <Book size={18} className="text-zinc-400" /> Professional Skills
                </h3>

                <div className="flex flex-wrap gap-3 mb-6">
                    {formData.skills.map((skill, index) => (
                        <span key={index} className="inline-flex items-center pl-4 pr-2 py-2 rounded-xl text-xs font-bold bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 group/skill transition-all hover:bg-white dark:hover:bg-zinc-800 hover:border-blue-200 dark:hover:border-blue-900/50">
                            {skill}
                            <button
                                type="button"
                                onClick={() => handleRemoveSkill(skill)}
                                className="ml-3 p-1 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                            >
                                <Minus size={14} />
                            </button>
                        </span>
                    ))}
                    {formData.skills.length === 0 && (
                        <p className="text-xs font-bold text-zinc-400 italic py-2">No skills added yet...</p>
                    )}
                </div>

                <div className="flex gap-3 max-w-md">
                    <Input
                        name="new_skill"
                        value={formData.new_skill}
                        onChange={handleChange}
                        placeholder="Add expertise..."
                        onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                        className="flex-grow rounded-xl border-zinc-200 dark:border-zinc-800"
                    />
                    <Button
                        type="button"
                        onClick={handleAddSkill}
                        variant="secondary"
                        className="flex items-center gap-2 px-6 rounded-xl border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-black text-xs uppercase tracking-widest hover:bg-zinc-50 transition-all shadow-sm"
                    >
                        <Plus size={16} /> Add
                    </Button>
                </div>
            </div>

            {/* Certifications Section */}
            <div>
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-3">
                        <Award size={18} className="text-zinc-400" /> Certifications
                    </h3>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => addArrayItem('certifications', { name: '', issuedBy: '', expiryDate: '', attachment: null })}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border-zinc-200 dark:border-zinc-800 font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-50 transition-all shadow-sm"
                    >
                        <Plus size={14} /> Add Certification
                    </Button>
                </div>

                <div className="space-y-6">
                    {formData.certifications.map((cert, index) => (
                        <div
                            key={index}
                            className="relative grid grid-cols-1 md:grid-cols-4 gap-6 p-8 border border-zinc-200 dark:border-zinc-800 rounded-[2rem] bg-zinc-50/30 dark:bg-zinc-900/10 transition-all hover:bg-white dark:hover:bg-zinc-900/20"
                        >
                            {formData.certifications.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeArrayItem(index, 'certifications')}
                                    className="absolute -top-3 -right-3 p-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-red-500 hover:border-red-200 shadow-sm transition-all duration-300 hover:scale-110 z-10"
                                >
                                    <Minus size={16} />
                                </button>
                            )}

                            <Input
                                label="Title"
                                name={`cert-name-${index}`}
                                value={cert.name}
                                onChange={(e) => handleArrayChange(index, 'name', e.target.value, 'certifications')}
                                placeholder="Certification Name"
                                className="rounded-xl border-zinc-200 dark:border-zinc-800"
                            />
                            <Input
                                label="Issuer"
                                name={`cert-issuedBy-${index}`}
                                value={cert.issuedBy}
                                onChange={(e) => handleArrayChange(index, 'issuedBy', e.target.value, 'certifications')}
                                placeholder="Organization Name"
                                className="rounded-xl border-zinc-200 dark:border-zinc-800"
                            />
                            <Input
                                label="Expires"
                                name={`cert-expiryDate-${index}`}
                                type="date"
                                value={cert.expiryDate}
                                onChange={(e) => handleArrayChange(index, 'expiryDate', e.target.value, 'certifications')}
                                icon={<Calendar size={18} className="text-zinc-400" />}
                                className="rounded-xl border-zinc-200 dark:border-zinc-800"
                            />

                            <div className="flex flex-col gap-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400 ml-1 mb-1.5 block">Evidence</span>
                                <label className="flex items-center justify-center w-full h-11 px-4 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 text-zinc-500 transition-all duration-300 group/file">
                                    <span className="text-xs font-bold truncate max-w-[150px]">
                                        {cert.attachment ? (
                                            typeof cert.attachment === 'string' ?
                                                getFileNameFromUrl(cert.attachment) :
                                                cert.attachment.name
                                        ) : 'Upload PDF/JPG'}
                                    </span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => handleArrayChange(index, 'attachment', e.target.files[0] || null, 'certifications')}
                                    />
                                    <FileText size={14} className="ml-2 text-zinc-400 group-hover/file:text-blue-500 transition-colors" />
                                </label>

                                {cert.attachment && (
                                    <div className="mt-2 flex justify-center animate-in fade-in duration-300">
                                        {(() => {
                                            let a = cert.attachment || cert._raw?.attachment || cert._raw?.path;
                                            let href = typeof a === 'string' ? a : (a && a.path ? a.path : null);
                                            if (!href) return null;
                                            if (typeof href === 'string' && href.startsWith('/uploads')) href = `${API_HOST}${href}`;
                                            return (
                                                <a href={href} target="_blank" rel="noreferrer" className="group/preview block relative rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
                                                    {isImageUrl(href) ? (
                                                        <img src={href} alt={cert.name} className="max-h-16 object-contain transition-transform group-hover/preview:scale-110" />
                                                    ) : (
                                                        <div className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold">View Doc</div>
                                                    )}
                                                </a>
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
};

export default SkillsAndCertificationsForm;
