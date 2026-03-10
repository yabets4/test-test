import React from 'react';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import { Users, User, Tag, Plus, XCircle, Shield, Briefcase, Trash2 } from 'lucide-react';

const EmployeeAssignmentSection = ({
    formData,
    mockEmployees,
    selectedTeamMemberToAdd,
    setSelectedTeamMemberToAdd,
    memberRoleTags,
    setMemberRoleTags,
    onAddTeamMember,
    onRemoveTeamMember,
    getEmployeeLabel
}) => {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-cyan-50 dark:bg-cyan-900/20 rounded-2xl text-cyan-600 dark:text-cyan-400 shadow-sm border border-cyan-100/50 dark:border-cyan-800/50">
                    <Users size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Human Capital Assignment</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Assemble the specialized team for this project</p>
                </div>
            </div>

            <div className="space-y-6">
                <div className="p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-1">Deploy New Member</label>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="md:col-span-5">
                            <Select
                                label="Specialist"
                                name="selectedTeamMemberToAdd"
                                options={mockEmployees.filter(emp => !formData.projectTeamMembers.some(member => String(member.employeeId) === String(emp.value)))}
                                value={selectedTeamMemberToAdd}
                                onChange={setSelectedTeamMemberToAdd}
                                placeholder="Choose employee..."
                                icon={<User size={18} className="text-slate-400" />}
                            />
                        </div>
                        <div className="md:col-span-5">
                            <Input
                                label="Project Role / Skillset"
                                name="memberRoleTags"
                                value={memberRoleTags}
                                onChange={(e) => setMemberRoleTags(e.target.value)}
                                placeholder="e.g., Senior Designer"
                                icon={<Tag size={18} className="text-slate-400" />}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Button
                                type="button"
                                onClick={onAddTeamMember}
                                disabled={!selectedTeamMemberToAdd || !memberRoleTags.trim()}
                                className="w-full h-11 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
                            >
                                <Plus size={20} /> Deploy
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {formData.projectTeamMembers.length === 0 ? (
                        <div className="sm:col-span-2 py-12 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                            <Users size={40} className="opacity-20 mb-3" />
                            <p className="text-sm font-medium">No team members assigned yet</p>
                        </div>
                    ) : (
                        formData.projectTeamMembers.map(member => (
                            <div
                                key={member.employeeId}
                                className="group p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all flex items-center justify-between"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold">
                                        {getEmployeeLabel(member.employeeId).charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white">{getEmployeeLabel(member.employeeId)}</div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">
                                            <Shield size={10} className="text-cyan-500" /> {member.roleOrSkillTags}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onRemoveTeamMember(member.employeeId)}
                                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeAssignmentSection;
