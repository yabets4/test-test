import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { Calendar, Tag, CheckCircle, TrendingUp, DollarSign, Clock, AlertTriangle } from 'lucide-react';

const TimelinePrioritySection = ({
    formData,
    handleChange,
    handleSelectChange,
    priorityLevels,
    projectStatuses
}) => {
    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-orange-50 dark:bg-orange-900/20 rounded-2xl text-orange-600 dark:text-orange-400 shadow-sm border border-orange-100/50 dark:border-orange-800/50">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Timeline & Priority</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Schedule constraints and execution urgency</p>
                    </div>
                </div>

                {formData.priorityLevel === 'High' && (
                    <div className="flex items-center gap-2 px-4 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-full border border-red-100 dark:border-red-900/30 animate-pulse">
                        <AlertTriangle size={14} /> High Urgency Project
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <Input
                    label="Estimated Start Date"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                    icon={<Clock size={18} className="text-slate-400" />}
                />
                <Input
                    label="Delivery Deadline"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                    min={formData.startDate}
                    icon={<Calendar size={18} className="text-slate-400" />}
                />
                <Select
                    label="Priority Classification"
                    name="priorityLevel"
                    options={priorityLevels}
                    value={formData.priorityLevel}
                    onChange={(value) => handleSelectChange('priorityLevel', value)}
                    required
                    icon={<Tag size={18} className="text-slate-400" />}
                />
                <Select
                    label="Workflow Status"
                    name="status"
                    options={projectStatuses}
                    value={formData.status}
                    onChange={(value) => handleSelectChange('status', value)}
                    required
                    icon={<CheckCircle size={18} className="text-slate-400" />}
                />
                <div className="p-6 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Target Progress</label>
                    <div className="flex gap-4 items-center">
                        <Input
                            name="progress"
                            type="number"
                            value={formData.progress}
                            onChange={handleChange}
                            placeholder="0"
                            min="0"
                            max="100"
                            icon={<TrendingUp size={18} className="text-slate-400" />}
                            className="flex-1"
                        />
                        <div className="text-2xl font-black text-blue-600 dark:text-blue-400 w-16 text-right">%</div>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${formData.progress}%` }} />
                    </div>
                </div>
                <div className="p-6 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Allocated Budget</label>
                    <Input
                        name="budget"
                        type="number"
                        value={formData.budget}
                        onChange={handleChange}
                        placeholder="0.00"
                        icon={<DollarSign size={18} className="text-slate-400" />}
                    />
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Currency: Ethiopian Birr (ETB)</div>
                </div>
            </div>
        </div>
    );
};

export default TimelinePrioritySection;
