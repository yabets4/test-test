import React from 'react';
import Card from '../../../../components/ui/Card';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Search } from 'lucide-react';

const FixedAssetFilters = ({
  searchTerm,
  setSearchTerm,
  filterCategory,
  setFilterCategory,
  filterStatus,
  setFilterStatus,
  fixedAssetCategories,
  fixedAssetStatuses,
}) => {
  return (
    <Card className="p-6 mb-6">
      <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <Input
          type="text"
          placeholder="Search by name, serial, location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={<Search className="w-5 h-5" />}
          className="w-full md:w-1/3"
        />
        <Select
          id="filterCategory"
          name="filterCategory"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          options={fixedAssetCategories}
          className="w-full md:w-auto"
          label="Filter by Category"
          hideLabel
        />
        <Select
          id="filterStatus"
          name="filterStatus"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={fixedAssetStatuses}
          className="w-full md:w-auto"
          label="Filter by Status"
          hideLabel
        />
      </div>
    </Card>
  );
};

export default FixedAssetFilters;