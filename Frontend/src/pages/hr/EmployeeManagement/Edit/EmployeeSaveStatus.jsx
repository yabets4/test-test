import { CheckCircle, AlertCircle } from 'lucide-react';

const EmployeeSaveStatus = ({ saveSuccess, error }) => {
    if (saveSuccess) {
        return (
            <div className="bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-200 px-6 py-4 rounded-xl relative mb-6 shadow-md flex items-center" role="alert">
                <CheckCircle className="mr-3 text-green-500 dark:text-green-300" size={24} />
                <div>
                    <strong className="font-bold">Success!</strong>
                    <span className="block sm:inline ml-2">Employee data saved successfully.</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-6 py-4 rounded-xl relative mb-6 shadow-md flex items-center" role="alert">
                <AlertCircle className="mr-3 text-red-500 dark:text-red-300" size={24} />
                <div>
                    <strong className="font-bold">Error!</strong>
                    <span className="block sm:inline ml-2">{error}</span>
                </div>
            </div>
        );
    }

    return null;
};

export default EmployeeSaveStatus;