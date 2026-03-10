import Card from '../../../../components/ui/Card';
import { Laptop, User, CheckCircle, RotateCcw } from 'lucide-react';

const AssetAssignmentSummary = ({ summaryTotals }) => {
    const { totalAssets, assignedAssets, availableAssets, returnedAssets } = summaryTotals;
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="p-5 sm:p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                <Laptop size={30} className="text-indigo-500 dark:text-indigo-400 mb-2 sm:mb-3" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-200">Total Assets</h3>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mt-1 sm:mt-2">{totalAssets}</p>
            </Card>
            <Card className="p-5 sm:p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                <User size={30} className="text-blue-500 dark:text-blue-400 mb-2 sm:mb-3" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-200">Assigned Assets</h3>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mt-1 sm:mt-2">{assignedAssets}</p>
            </Card>
            <Card className="p-5 sm:p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                <CheckCircle size={30} className="text-green-500 dark:text-green-400 mb-2 sm:mb-3" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-200">Available Assets</h3>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mt-1 sm:mt-2">{availableAssets}</p>
            </Card>
            <Card className="p-5 sm:p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                <RotateCcw size={30} className="text-teal-500 dark:text-teal-400 mb-2 sm:mb-3" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-200">Returned Assets</h3>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mt-1 sm:mt-2">{returnedAssets}</p>
            </Card>
        </div>
    );
};

export default AssetAssignmentSummary;