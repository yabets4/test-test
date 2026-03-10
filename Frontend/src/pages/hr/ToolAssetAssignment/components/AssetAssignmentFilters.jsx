import React, { useMemo } from 'react';
import Card from '../../../../components/ui/Card';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Search, User, Tag, Filter, Calendar } from 'lucide-react';

const assignmentStatuses = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Assigned', label: 'Assigned' },
  { value: 'Returned', label: 'Returned' },
  { value: 'Lost', label: 'Lost' },
  { value: 'Damaged', label: 'Damaged' },
];

const AssetAssignmentFilters = ({
  searchTerm, setSearchTerm,
  filterEmployeeId, setFilterEmployeeId,
  filterAssetType, setFilterAssetType,
  filterStatus, setFilterStatus,
  startDate, setStartDate,
  endDate, setEndDate,
  mockEmployees, mockAssets
}) => {

  const mockEmployeesForFilter = useMemo(() => [
    { value: '', label: 'All Employees' },
    ...mockEmployees.map(emp => ({ value: emp.id, label: emp.name }))
  ], [mockEmployees]);

  const mockAssetTypesForFilter = useMemo(() => [
    { value: 'all', label: 'All Asset Types' },
    ...Array.from(new Set(mockAssets.map(asset => asset.type || 'General'))).map(type => ({ value: type, label: type }))
  ], [mockAssets]);

  return (
    <Card className="p-5 sm:p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 mb-6 sm:mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Input
          label="Search Assignments"
          name="searchTerm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by employee, asset, serial..."
          icon={<Search size={18} className="text-gray-400 dark:text-gray-500" />}
          className="dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
        />
        <Select
          label="Filter by Employee"
          name="filterEmployeeId"
          options={mockEmployeesForFilter}
          value={filterEmployeeId}
          onChange={(e) => setFilterEmployeeId(e.target.value)}
          icon={<User size={18} className="text-gray-400 dark:text-gray-500" />}
          className="dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
        />
        <Select
          label="Filter by Asset Type"
          name="filterAssetType"
          options={mockAssetTypesForFilter}
          value={filterAssetType}
          onChange={(e) => setFilterAssetType(e.target.value)}
          icon={<Tag size={18} className="text-gray-400 dark:text-gray-500" />}
          className="dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
        />
        <Select
          label="Filter by Status"
          name="filterStatus"
          options={assignmentStatuses}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          icon={<Filter size={18} className="text-gray-400 dark:text-gray-500" />}
          className="dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 col-span-full lg:col-span-2">
          <Input
            label="Assignment Start Date"
            name="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            icon={<Calendar size={18} className="text-gray-400 dark:text-gray-500" />}
            className="dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
          />
          <Input
            label="Assignment End Date"
            name="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            icon={<Calendar size={18} className="text-gray-400 dark:text-gray-500" />}
            className="dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
          />
        </div>
      </div>
    </Card>
  );
};

export default AssetAssignmentFilters;
