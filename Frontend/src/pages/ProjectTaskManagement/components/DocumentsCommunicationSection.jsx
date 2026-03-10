import Input from '../../../components/ui/input';
import { MessageSquareText, Upload, Info, MessageSquare, FileText, Trash2, ExternalLink } from 'lucide-react';

const DocumentsCommunicationSection = ({
    formData,
    handleChange,
    handleFileChange,
    handleRemoveFile
}) => {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-pink-50 dark:bg-pink-900/20 rounded-2xl text-pink-600 dark:text-pink-400 shadow-sm border border-pink-100/50 dark:border-pink-800/50">
                    <MessageSquareText size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Project Repository</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Collaborative notes and technical documentation</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
                <div className="space-y-4">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Document Attachments</label>
                    <div
                        className="relative group cursor-pointer p-8 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-pink-300 dark:hover:border-pink-900/50 transition-all text-center"
                        onClick={() => document.getElementById('project-file-upload').click()}
                    >
                        <input
                            id="project-file-upload"
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                            <Upload size={24} className="text-pink-500" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Upload Documents</h4>
                        <p className="text-[10px] text-slate-500 mt-1">PDF, Excel, Images (Max 10MB each)</p>
                    </div>

                    <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                        {formData.uploadedFiles.length > 0 ? (
                            formData.uploadedFiles.map((file, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-pink-50 dark:bg-pink-900/30 rounded-xl text-pink-600">
                                            <FileText size={16} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[150px]">{file.name}</span>
                                            {file.source && <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Src: {file.source}</span>}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveFile(file.name)}
                                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-4 bg-slate-50/50 dark:bg-slate-900/10 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">No files attached</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <Input
                        label="Internal Executive Notes"
                        name="notesInstructions"
                        type="textarea"
                        rows="4"
                        value={formData.notesInstructions}
                        onChange={handleChange}
                        placeholder="Detailed operational instructions for the production floor..."
                        icon={<Info size={18} className="text-slate-400" />}
                        className="rounded-[2rem]"
                    />

                    <div className="p-6 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/20 dark:to-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-800/50">
                        <div className="flex items-center gap-2 mb-4">
                            <MessageSquare size={16} className="text-pink-500" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Client Portal Sync</span>
                        </div>
                        <Input
                            label="Customer Comments"
                            name="customerComments"
                            type="textarea"
                            rows="3"
                            value={formData.customerComments}
                            onChange={handleChange}
                            placeholder="Direct feedback from lead/order discovery phase..."
                            icon={<ExternalLink size={16} className="text-slate-400 opacity-50" />}
                            className="bg-transparent border-transparent px-0"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentsCommunicationSection;
