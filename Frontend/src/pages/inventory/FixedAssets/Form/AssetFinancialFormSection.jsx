import React from 'react';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Calendar, DollarSign, SquareCheckBig, Clock } from 'lucide-react';

const AssetFinancialFormSection = ({
  formData,
  formErrors,
  handleChange,
  isSubmitting,
  depreciationMethods
}) => {
  // Format acquisition date for <input type="date" />
  const formattedDate = formData.acquisitionDate
    ? new Date(formData.acquisitionDate).toISOString().split('T')[0]
    : '';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
      <Input
        label="Acquisition Date"
        id="acquisitionDate"
        name="acquisitionDate"
        type="date"
        value={formattedDate}
        onChange={handleChange}
        required
        error={formErrors.acquisitionDate}
        icon={<Calendar className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Input
        label="Acquisition Value ($)"
        id="acquisitionValue"
        name="acquisitionValue"
        type="number"
        value={formData.acquisitionValue}
        onChange={handleChange}
        placeholder="e.g., 50000.00"
        step="0.01"
        required
        error={formErrors.acquisitionValue}
        icon={<DollarSign className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Input
        label="Current Value ($)"
        id="currentValue"
        name="currentValue"
        type="number"
        value={formData.currentValue}
        onChange={handleChange}
        placeholder="e.g., 45000.00 (optional)"
        step="0.01"
        icon={<DollarSign className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Select
        label="Depreciation Method"
        id="depreciationMethod"
        name="depreciationMethod"
        value={formData.depreciationMethod}
        onChange={handleChange}
        options={depreciationMethods}
        placeholder="Select Method"
        required
        error={formErrors.depreciationMethod}
        icon={<SquareCheckBig className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Input
        label="Useful Life (Years)"
        id="usefulLifeYears"
        name="usefulLifeYears"
        type="number"
        value={formData.usefulLifeYears}
        onChange={handleChange}
        placeholder="e.g., 10"
        min="1"
        required
        error={formErrors.usefulLifeYears}
        icon={<Clock className="w-5 h-5" />}
        disabled={isSubmitting}
      />
    </div>
  );
};

export default AssetFinancialFormSection;
