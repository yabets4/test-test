import Card from '../../../../components/ui/Card';
import Button from '../../../../components/ui/Button';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { Save, User, Briefcase } from 'lucide-react';
import EmployeeFormSection from './EmployeeFormSection';

const EmployeeEditForm = ({ employee, isSaving, handleChange, handleSelectChange, handleSubmit }) => (
    <Card className="p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <form onSubmit={handleSubmit}>
            <EmployeeFormSection
                title="Personal Information"
                icon={User}
                iconColor="text-purple-600 dark:text-purple-400"
                employee={employee}
                handleChange={handleChange}
                handleSelectChange={handleSelectChange}
            />

            <EmployeeFormSection
                title="Job Information"
                icon={Briefcase}
                iconColor="text-teal-600 dark:text-teal-400"
                employee={employee}
                handleChange={handleChange}
                handleSelectChange={handleSelectChange}
            />
            
            <div className="flex justify-end gap-4 mt-8">
                <Button
                    type="submit"
                    variant="primary"
                    className="px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <>
                            <LoadingSpinner size={20} className="text-white" /> Saving...
                        </>
                    ) : (
                        <>
                            <Save size={20} /> Save Changes
                        </>
                    )}
                </Button>
            </div>
        </form>
    </Card>
);

export default EmployeeEditForm;