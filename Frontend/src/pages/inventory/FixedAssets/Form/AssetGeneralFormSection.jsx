import React from 'react';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Wrench, Tag, QrCode, MapPin, Gauge, User } from 'lucide-react';

const AssetGeneralFormSection = ({
  formData,
  formErrors,
  handleChange,
  isSubmitting,
  fixedAssetCategories,
  fixedAssetStatuses,
  locations = [], // <--- add locations prop
  employeeOptions = [],
}) => {
  // Map locations to Select options
  const locationOptions = [
    { value: '', label: 'Select Location', disabled: true },
    ...locations.map(loc => ({ value: loc.location_id, label: loc.name })),
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
      <Input
        label="Asset Name"
        id="name"
        name="name"
        type="text"
        value={formData.name}
        onChange={handleChange}
        placeholder="e.g., Industrial Lathe"
        required
        error={formErrors.name}
        icon={<Wrench className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Select
        label="Category"
        id="category"
        name="category"
        value={formData.category}
        onChange={handleChange}
        options={fixedAssetCategories}
        placeholder="Select Category"
        required
        error={formErrors.category}
        icon={<Tag className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Input
        label="Serial Number"
        id="serialNumber"
        name="serialNumber"
        type="text"
        value={formData.serialNumber}
        onChange={handleChange}
        placeholder="e.g., SN-12345-ABC"
        required
        error={formErrors.serialNumber}
        icon={<QrCode className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Select
        label="Location"
        id="location"
        name="location"
        value={formData.location}
        onChange={handleChange}
        options={locationOptions} // <--- dynamic options
        placeholder="Select Location"
        required
        error={formErrors.location}
        icon={<MapPin className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Select
        label="Status"
        id="status"
        name="status"
        value={formData.status}
        onChange={handleChange}
        options={fixedAssetStatuses}
        placeholder="Select Status"
        required
        error={formErrors.status}
        icon={<Gauge className="w-5 h-5" />}
        disabled={isSubmitting}
      />
      <Select
        label="Assigned To (Optional)"
        id="assignedTo"
        name="assignedTo"
        value={formData.assignedTo}
        onChange={handleChange}
        options={[{ value: '', label: 'Unassigned' }, ...employeeOptions]}
        placeholder="Select Assignee"
        icon={<User className="w-5 h-5" />}
        disabled={isSubmitting}
        error={formErrors.assignedTo}
      />
    </div>
  );
};

export default AssetGeneralFormSection;
