import { Link } from 'react-router-dom';
import Button from '../../../../components/ui/Button';
import { ArrowLeft, Edit } from 'lucide-react';

const EmployeeEditHeader = ({ employee }) => (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-gray-100 flex items-center gap-4">
            <Edit className="w-11 h-11 text-blue-600 dark:text-blue-400" />
            Edit Employee: {employee?.firstName} {employee?.lastName}
        </h1>
        <Link to="/hr/employees" className="w-full sm:w-auto">
            <Button variant="secondary" className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600">
                <ArrowLeft size={20} /> Back to Employee List
            </Button>
        </Link>
    </div>
);

export default EmployeeEditHeader;