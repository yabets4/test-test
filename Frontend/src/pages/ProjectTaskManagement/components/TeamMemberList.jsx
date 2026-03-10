import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { Plus, XCircle, Tag, User } from 'lucide-react';

const TeamMemberList = ({ teamMembers, onAddMember, onRemoveMember, availableEmployees }) => {
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [roleTags, setRoleTags] = useState('');

    const handleAddMember = () => {
        if (selectedEmployee && roleTags.trim() && !teamMembers.some(member => member.employeeId === selectedEmployee)) {
            onAddMember(selectedEmployee, roleTags.trim());
            setSelectedEmployee('');
            setRoleTags('');
        }
    };

    const getEmployeeLabel = (employeeId) => {
        return availableEmployees.find(emp => emp.value === employeeId)?.label || 'Unknown Employee';
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
                <Select
                    name="selectedEmployee"
                    options={availableEmployees.filter(emp =>
                        !teamMembers.some(member => member.employeeId === emp.value)
                    )}
                    value={selectedEmployee}
                    onChange={setSelectedEmployee}
                    placeholder="Select team member"
                    icon={<User size={18} className="text-gray-400 dark:text-gray-500" />}
                    className="flex-1 min-w-48"
                />
                <Input
                    label=""
                    name="roleTags"
                    value={roleTags}
                    onChange={(e) => setRoleTags(e.target.value)}
                    placeholder="Role/Skill Tags"
                    icon={<Tag size={18} className="text-gray-400 dark:text-gray-500" />}
                    className="flex-1 min-w-32"
                />
                <Button
                    type="button"
                    onClick={handleAddMember}
                    disabled={!selectedEmployee || !roleTags.trim()}
                    className="p-2.5 rounded-lg"
                >
                    <Plus size={20} />
                </Button>
            </div>

            <div className="flex flex-wrap gap-2">
                {teamMembers.map(member => (
                    <span
                        key={member.employeeId}
                        className="flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-sm font-medium"
                    >
                        {getEmployeeLabel(member.employeeId)} ({member.roleOrSkillTags})
                        <button
                            type="button"
                            onClick={() => onRemoveMember(member.employeeId)}
                            className="ml-1 text-blue-600 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100"
                        >
                            <XCircle size={14} />
                        </button>
                    </span>
                ))}
            </div>
        </div>
    );
};

export default TeamMemberList;
