import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { Layers, File, Package, ClipboardList, Upload, CheckCircle2 } from 'lucide-react';

const DesignBOMSection = ({
    formData,
    handleChange,
    handleSelectChange,
    mockDesignFiles,
    boms = [],
    products = [],
    productType = ''
}) => {
    const isCustomizable = productType?.toLowerCase()?.includes('customizable');
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-purple-50 dark:bg-purple-900/20 rounded-2xl text-purple-600 dark:text-purple-400 shadow-sm border border-purple-100/50 dark:border-purple-800/50">
                    <Layers size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Design & Specifications</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Technical blueprints and material structures</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <Select
                    label="Active Design Profile"
                    name="linkedDesignFileTemplateId"
                    options={[{ value: '', label: 'None Selected' }, ...mockDesignFiles]}
                    value={formData.linkedDesignFileTemplateId}
                    onChange={(value) => handleSelectChange('linkedDesignFileTemplateId', value)}
                    icon={<File size={18} className="text-slate-400" />}
                />
                <Select
                    label="Core Product Link"
                    name="linkedProducts"
                    options={[
                        { value: '', label: 'Unlinked' },
                        ...products.map(p => ({ value: p.product_name || p.name, label: p.product_name || p.name }))
                    ]}
                    value={formData.linkedProducts}
                    onChange={(value) => handleSelectChange('linkedProducts', value)}
                    icon={<Package size={18} className="text-slate-400" />}
                />

                {isCustomizable && (
                    <div className="md:col-span-2 p-6 bg-purple-50/30 dark:bg-purple-900/10 rounded-3xl border border-purple-100/50 dark:border-purple-900/30">
                        <Select
                            label="Bill of Materials (BOM) Iteration"
                            name="billOfMaterialsVersion"
                            options={[
                                { value: '', label: 'Generic / No BOM' },
                                ...boms.map(b => ({ value: b.bom_id || b.id, label: `${b.name} (v${b.version})` }))
                            ]}
                            value={formData.billOfMaterialsVersion}
                            onChange={(value) => handleSelectChange('billOfMaterialsVersion', value)}
                            icon={<ClipboardList size={18} className="text-slate-400" />}
                        />
                        {formData.billOfMaterialsVersion && (
                            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-widest">
                                <CheckCircle2 size={12} /> BOM selection will trigger material reservation
                            </div>
                        )}
                    </div>
                )}

                <div className="md:col-span-2">
                    <Input
                        label="Technical Requirements & Modification Notes"
                        name="customRequirementsUploads"
                        type="textarea"
                        rows="3"
                        value={formData.customRequirementsUploads}
                        onChange={handleChange}
                        placeholder="Specific material deviations, finishing requirements, or dimensions..."
                        icon={<Upload size={18} className="text-slate-400" />}
                        className="rounded-2xl"
                    />
                </div>
            </div>
        </div>
    );
};

export default DesignBOMSection;
