import Select from '../../../components/ui/Select';
import { Package, GitPullRequest, Search, CheckCircle2 } from 'lucide-react';

const MaterialsEstimationSection = ({
    formData,
    handleSelectChange,
    generateTasks,
    hasBOM
}) => {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-teal-50 dark:bg-teal-900/20 rounded-2xl text-teal-600 dark:text-teal-400 shadow-sm border border-teal-100/50 dark:border-teal-800/50">
                    <Package size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Material Inventory Plan</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Automated stock analysis and store requests</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                    <div className="flex items-center gap-3 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                        <Search size={14} /> Global Availability Check
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        The system will automatically cross-reference the selected **Bill of Materials** against the current **Warehouse Inventory** level upon project launch.
                    </p>
                    <div className="pt-2 flex items-center gap-2 text-emerald-500 font-bold text-xs">
                        <CheckCircle2 size={16} /> Live sync enabled
                    </div>
                </div>

                <div className="p-8 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
                    <Select
                        label="Automated Material Request"
                        name="triggerMaterialRequest"
                        options={[{ value: 'No', label: 'Manual Request Only' }, { value: 'Yes', label: 'Auto-Generate store ticket' }]}
                        value={formData.triggerMaterialRequest}
                        onChange={(value) => handleSelectChange('triggerMaterialRequest', value)}
                        icon={<GitPullRequest size={18} className="text-teal-500" />}
                    />
                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/50">
                        <button
                            type="button"
                            onClick={generateTasks}
                            disabled={!hasBOM}
                            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-black uppercase text-xs tracking-widest transition-all ${hasBOM
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                        >
                            <GitPullRequest size={18} />
                            Generate Tasks from BOM
                        </button>
                    </div>
                    <p className="text-[10px] text-slate-400 italic">
                        Selecting 'Yes' will pre-fill a material requisition form for the store manager.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default MaterialsEstimationSection;
