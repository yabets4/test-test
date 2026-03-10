import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { Plus, MinusCircle, User, Calendar, Hourglass } from 'lucide-react';

const ToolAssignmentList = ({
    toolAssignments,
    onAddAssignment,
    onRemoveAssignment,
    onUpdateAssignment,
    availableEmployees,
    toolTypeId
}) => {
    const assignments = toolAssignments.find(ta => ta.toolTypeId === toolTypeId)?.assignments || [];

    const handleAddAssignment = () => {
        onAddAssignment(toolTypeId);
    };

    const handleRemoveAssignment = (assignmentId) => {
        onRemoveAssignment(toolTypeId, assignmentId);
    };

    const handleUpdateAssignment = (assignmentId, field, value) => {
        onUpdateAssignment(toolTypeId, assignmentId, field, value);
    };

    const getEmployeeLabel = (employeeId) => {
        return availableEmployees.find(emp => emp.value === employeeId)?.label || 'Unknown Employee';
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h4 className="font-medium text-gray-800 dark:text-white">Tool Assignments</h4>
                <Button
                    type="button"
                    onClick={handleAddAssignment}
                    className="p-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white"
                    title="Add Assignment"
                >
                    <Plus size={16} />
                </Button>
            </div>

            {assignments.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-sm">No assignments yet. Click + to add one.</p>
            ) : (
                assignments.map(assignment => (
                    <div
                        key={assignment.id}
                        className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-500"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                            <Select
                                label="Employee"
                                name={`employee-${toolTypeId}-${assignment.id}`}
                                options={[
                                    { value: '', label: 'Select Employee' },
                                    ...availableEmployees.map(member => ({
                                        value: member.value,
                                        label: member.label,
                                    })),
                                ]}
                                value={assignment.assignedEmployeeId}
                                onChange={value => handleUpdateAssignment(assignment.id, 'assignedEmployeeId', value)}
                                placeholder="Select team member"
                                icon={<User size={16} className="text-gray-400 dark:text-gray-500" />}
                            />

                            <Input
                                label="Start Date"
                                name={`startDate-${toolTypeId}-${assignment.id}`}
                                type="date"
                                value={assignment.startDate}
                                onChange={e => handleUpdateAssignment(assignment.id, 'startDate', e.target.value)}
                                icon={<Calendar size={16} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Input
                                label="End Date"
                                name={`endDate-${toolTypeId}-${assignment.id}`}
                                type="date"
                                value={assignment.endDate}
                                onChange={e => handleUpdateAssignment(assignment.id, 'endDate', e.target.value)}
                                icon={<Calendar size={16} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Input
                                label="Start Time"
                                name={`startTime-${toolTypeId}-${assignment.id}`}
                                type="time"
                                value={assignment.startTime}
                                onChange={e => handleUpdateAssignment(assignment.id, 'startTime', e.target.value)}
                                icon={<Hourglass size={16} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Input
                                label="End Time"
                                name={`endTime-${toolTypeId}-${assignment.id}`}
                                type="time"
                                value={assignment.endTime}
                                onChange={e => handleUpdateAssignment(assignment.id, 'endTime', e.target.value)}
                                icon={<Hourglass size={16} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <div className="flex items-end">
                                <Button
                                    type="button"
                                    onClick={() => handleRemoveAssignment(assignment.id)}
                                    className="p-2 rounded-lg bg-red-500 hover:bg-red-600 text-white"
                                    title="Remove Assignment"
                                >
                                    <MinusCircle size={16} />
                                </Button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default ToolAssignmentList;
