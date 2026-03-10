import React from 'react';
import Card from '../../../../components/ui/Card';
import Table from '../../../../components/ui/Table';
import Button from '../../../../components/ui/Button';
import { Eye, Edit, RotateCcw, ListChecks } from 'lucide-react';

const getStatusClasses = (status) => {
    switch (status) {
        case 'Assigned': return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
        case 'Returned': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
        case 'Lost': return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
        case 'Damaged': return 'bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-100';
        default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
};

const AssetAssignmentTable = ({ data, onView, onEdit, onReturn }) => {
    const assetAssignmentTableColumns = [
        { header: 'Asset Name', accessor: 'asset.name' },
        { header: 'Serial Number', accessor: 'asset.serialNumber' },
        { header: 'Type', accessor: 'asset.type' },
        { header: 'Assigned To', accessor: 'employee.name' },
        { header: 'Assignment Date', accessor: 'assignmentDate' },
        { header: 'Return Date', accessor: 'returnDate', render: (row) => row.returnDate || 'N/A' },
        {
            header: 'Status',
            render: (row) => (
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusClasses(row.status)}`}>
                    {row.status}
                </span>
            ),
        },
        {
            header: 'Actions',
            render: (row) => (
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <Button variant="secondary" size="sm" onClick={() => onView(row)} className="flex items-center justify-center gap-1 w-full sm:w-auto">
                        <Eye size={16} /> View
                    </Button>
                    {row.status === 'Assigned' && (
                        <>
                            <Button variant="secondary" size="sm" onClick={() => onEdit(row)} className="flex items-center justify-center gap-1 w-full sm:w-auto">
                                <Edit size={16} /> Edit
                            </Button>
                            <Button variant="danger" size="sm" onClick={() => onReturn(row.id)} className="flex items-center justify-center gap-1 w-full sm:w-auto">
                                <RotateCcw size={16} /> Return
                            </Button>
                        </>
                    )}
                </div>
            ),
        },
    ];

    return (
        <Card className="p-6 sm:p-8 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <ListChecks size={24} className="text-indigo-500 dark:text-indigo-400" /> Current Asset Assignments
            </h2>
            {data.length > 0 ? (
                <div className="overflow-x-auto">
                    <Table columns={assetAssignmentTableColumns} data={data} />
                </div>
            ) : (
                <div className="text-center py-8 sm:py-10 text-gray-500 dark:text-gray-400 text-base sm:text-lg">
                    No asset assignments found matching your criteria.
                </div>
            )}
        </Card>
    );
};

export default AssetAssignmentTable;