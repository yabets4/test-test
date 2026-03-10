import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { ShieldAlert, CheckCircle, User, AlertCircle, ShieldCheck, Flag } from 'lucide-react';

const QualityControlRiskSection = ({
    formData,
    handleChange,
    handleSelectChange,
    mockEmployees
}) => {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/50 dark:border-indigo-800/50">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Quality Assurance & Risk</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Standard compliance and preventative mitigation</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="md:col-span-1">
                    <Select
                        label="Compliance Supervisor"
                        name="qcResponsibleEmployeeId"
                        options={[{ value: '', label: 'Assign Inspector' }, ...mockEmployees]}
                        value={formData.qcResponsibleEmployeeId}
                        onChange={(value) => handleSelectChange('qcResponsibleEmployeeId', value)}
                        icon={<User size={18} className="text-slate-400" />}
                    />
                </div>
                <div className="md:col-span-1">
                    <Input
                        label="Critical QC Checkpoints"
                        name="qcCheckpoints"
                        type="textarea"
                        rows="2"
                        value={formData.qcCheckpoints}
                        onChange={handleChange}
                        placeholder="Define key inspection gates..."
                        icon={<CheckCircle size={18} className="text-slate-400" />}
                        className="rounded-2xl"
                    />
                </div>

                <div className="md:col-span-2 p-6 bg-red-50/30 dark:bg-red-900/10 rounded-3xl border border-red-100/50 dark:border-red-900/30">
                    <div className="flex items-center gap-3 mb-4">
                        <Flag size={18} className="text-red-500" />
                        <span className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest">Risk Mitigation Registry</span>
                    </div>
                    <Input
                        label="Identified Vulnerabilities / Warnings"
                        name="knownRisksWarnings"
                        type="textarea"
                        rows="2"
                        value={formData.knownRisksWarnings}
                        onChange={handleChange}
                        placeholder="Log potential bottlenecks, material shortages, or technical complexities..."
                        icon={<ShieldAlert size={18} className="text-red-400" />}
                        className="!bg-white dark:!bg-slate-800 rounded-2xl border-red-100 dark:border-red-900/30"
                    />
                </div>
            </div>
        </div>
    );
};

export default QualityControlRiskSection;
