import React from 'react';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import { Wrench, User, Plus, XCircle, Calendar, Hourglass, MinusCircle, Hammer, Info, Settings, Clock, Trash2 } from 'lucide-react';

const ToolMachinePlanningSection = ({
    formData,
    mockToolTypes,
    mockEmployees,
    selectedToolTypeToAdd,
    setSelectedToolTypeToAdd,
    onAddToolType,
    onRemoveToolType,
    onAddToolAssignment,
    onRemoveToolAssignment,
    onToolAssignmentChange,
    getToolTypeLabel,
    getEmployeeLabel
}) => {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-red-50 dark:bg-red-900/20 rounded-2xl text-red-600 dark:text-red-400 shadow-sm border border-red-100/50 dark:border-red-800/50">
                    <Hammer size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Machinery & Assets</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Reserve tools and equipment for the production cycle</p>
                </div>
            </div>

            <div className="space-y-8">
                {/* Tool Type Selection */}
                <div className="p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-1">Resource Inventory</label>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="flex-1 w-full">
                            <Select
                                name="selectedToolTypeToAdd"
                                options={mockToolTypes.filter(tool => !formData.requiredToolTypes.map(String).includes(String(tool.value)))}
                                value={selectedToolTypeToAdd}
                                onChange={setSelectedToolTypeToAdd}
                                placeholder="Select machinery or specialized tool..."
                                icon={<Wrench size={18} className="text-slate-400" />}
                            />
                        </div>
                        <Button
                            type="button"
                            onClick={onAddToolType}
                            disabled={!selectedToolTypeToAdd}
                            className="w-full sm:w-auto px-8 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/20 flex items-center justify-center gap-2"
                        >
                            <Plus size={20} /> Request Tool
                        </Button>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                        {formData.requiredToolTypes.length === 0 ? (
                            <div className="text-xs text-slate-400 italic">No assets requested yet</div>
                        ) : (
                            formData.requiredToolTypes.map((toolTypeId, index) => (
                                <div
                                    key={toolTypeId}
                                    className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm group hover:border-red-200 dark:hover:border-red-900/50 transition-colors"
                                >
                                    <div className="w-2 h-2 rounded-full bg-red-500" />
                                    <span className="text-sm font-bold">{getToolTypeLabel(toolTypeId)}</span>
                                    <button
                                        type="button"
                                        onClick={() => onRemoveToolType(index)}
                                        className="ml-2 p-1 text-slate-300 hover:text-red-500 transition-colors"
                                    >
                                        <XCircle size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Tool Assignments */}
                {formData.requiredToolTypes.length > 0 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Settings size={20} className="text-blue-500" /> Operational Allocation
                            </h3>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                                {formData.toolAssignments.length} Groups
                            </div>
                        </div>

                        {formData.toolAssignments.map(assignmentGroup => {
                            const { toolName, assignments } = assignmentGroup;
                            return (
                                <div
                                    key={toolName}
                                    className="p-1 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden"
                                >
                                    <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-900/30 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-blue-500 rounded-xl text-white">
                                                <Hammer size={16} />
                                            </div>
                                            <span className="font-bold text-slate-900 dark:text-white">{getToolTypeLabel(toolName)}</span>
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={() => onAddToolAssignment(toolName)}
                                            className="h-8 w-8 p-0 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md flex items-center justify-center transition-transform hover:rotate-90"
                                        >
                                            <Plus size={16} />
                                        </Button>
                                    </div>

                                    <div className="p-6 space-y-4">
                                        {assignments.length === 0 ? (
                                            <div className="py-8 text-center bg-slate-50 dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                                                <Info size={24} className="mx-auto text-slate-300 mb-2" />
                                                <p className="text-xs text-slate-500">No operators assigned to this asset yet.</p>
                                            </div>
                                        ) : (
                                            assignments.map((assignment, idx) => (
                                                <div
                                                    key={assignment.id}
                                                    className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
                                                        <div className="md:col-span-4">
                                                            <Select
                                                                label="Operator"
                                                                options={[{ value: '', label: 'Select Team Member' }, ...formData.projectTeamMembers.map(member => ({ value: member.employeeId, label: getEmployeeLabel(member.employeeId) }))]}
                                                                value={assignment.assignedEmployeeId}
                                                                onChange={value => onToolAssignmentChange(toolName, assignment.id, 'assignedEmployeeId', value)}
                                                                icon={<User size={16} className="text-slate-400" />}
                                                            />
                                                        </div>
                                                        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                            <Input label="Start" type="date" value={assignment.startDate} onChange={e => onToolAssignmentChange(toolName, assignment.id, 'startDate', e.target.value)} icon={<Calendar size={14} />} />
                                                            <Input label="End" type="date" value={assignment.endDate} onChange={e => onToolAssignmentChange(toolName, assignment.id, 'endDate', e.target.value)} icon={<Calendar size={14} />} />
                                                            <Input label="In" type="time" value={assignment.startTime} onChange={e => onToolAssignmentChange(toolName, assignment.id, 'startTime', e.target.value)} icon={<Clock size={14} />} />
                                                            <Input label="Out" type="time" value={assignment.endTime} onChange={e => onToolAssignmentChange(toolName, assignment.id, 'endTime', e.target.value)} icon={<Clock size={14} />} />
                                                        </div>
                                                        <div className="md:col-span-1 flex justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() => onRemoveToolAssignment(toolName, assignment.id)}
                                                                className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ToolMachinePlanningSection;
