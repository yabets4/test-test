import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import { Plus, XCircle, Wrench } from 'lucide-react';

const ToolTypeList = ({ toolTypes, onAddToolType, onRemoveToolType, availableToolTypes }) => {
    const [selectedToolType, setSelectedToolType] = useState('');

    const handleAddToolType = () => {
        if (selectedToolType && !toolTypes.includes(selectedToolType)) {
            onAddToolType(selectedToolType);
            setSelectedToolType('');
        }
    };

    const getToolTypeLabel = (toolTypeId) => {
        return availableToolTypes.find(tool => tool.value === toolTypeId)?.label || 'Unknown Tool';
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Select
                    name="selectedToolType"
                    options={availableToolTypes.filter(tool => !toolTypes.includes(tool.value))}
                    value={selectedToolType}
                    onChange={setSelectedToolType}
                    placeholder="Select tool type"
                    icon={<Wrench size={18} className="text-gray-400 dark:text-gray-500" />}
                    className="flex-1"
                />
                <Button
                    type="button"
                    onClick={handleAddToolType}
                    disabled={!selectedToolType}
                    className="p-2.5 rounded-lg"
                >
                    <Plus size={20} />
                </Button>
            </div>

            <div className="flex flex-wrap gap-2">
                {toolTypes.map(toolTypeId => (
                    <span
                        key={toolTypeId}
                        className="flex items-center gap-1 px-3 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-sm font-medium"
                    >
                        {getToolTypeLabel(toolTypeId)}
                        <button
                            type="button"
                            onClick={() => onRemoveToolType(toolTypeId)}
                            className="ml-1 text-purple-600 hover:text-purple-900 dark:text-purple-300 dark:hover:text-purple-100"
                        >
                            <XCircle size={14} />
                        </button>
                    </span>
                ))}
            </div>
        </div>
    );
};

export default ToolTypeList;
