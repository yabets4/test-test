import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Tag, ListFilter, Scale, Factory, Boxes, Shield, Cpu } from 'lucide-react';

const CoreDetailsSection = ({ formData, handleChange, errors, categories, uoms, suppliers }) => {
    return (
        <div className="space-y-10">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl border border-blue-500/20">
                    <Shield size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
                        Core Identification
                    </h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Baseline Structural Registry</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <Input
                    label="MATERIAL DESIGNATION"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., HIGH-TENSILE TITANIUM"
                    className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs uppercase"
                    icon={<Tag size={18} className="text-slate-400" />}
                    error={errors.name}
                    required
                />

                <Select
                    label="GENETIC CATEGORY"
                    id="category_id"
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    options={categories.map(cat => ({ value: cat.category_id, label: cat.name?.toUpperCase() }))}
                    placeholder="Select Class"
                    className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                    icon={<ListFilter size={18} className="text-slate-400" />}
                    error={errors.category_id}
                    required
                />

                <Select
                    label="MEASUREMENT STANDARD"
                    id="uom"
                    name="uom"
                    value={formData.uom}
                    onChange={handleChange}
                    options={uoms}
                    placeholder="Select UoM"
                    className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                    icon={<Scale size={18} className="text-slate-400" />}
                    error={errors.uom}
                    required
                />

                <Select
                    label="ORIGIN SUPPLIER"
                    id="supplier_id"
                    name="supplier_id"
                    value={formData.supplier_id}
                    onChange={handleChange}
                    options={suppliers}
                    placeholder="Select Source"
                    className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                    icon={<Factory size={18} className="text-slate-400" />}
                    error={errors.supplier_id}
                    required
                />

                <Input
                    label="INITIAL QUANTITY"
                    id="current_stock"
                    name="current_stock"
                    type="number"
                    value={formData.current_stock}
                    onChange={handleChange}
                    placeholder="0"
                    className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                    icon={<Boxes size={18} className="text-slate-400" />}
                    error={errors.current_stock}
                />
            </div>
        </div>
    );
};

export default CoreDetailsSection;