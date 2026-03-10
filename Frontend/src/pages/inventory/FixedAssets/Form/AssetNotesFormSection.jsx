import React from 'react';
import { Textarea } from '../../../../components/ui/Textarea';
import { FileText } from 'lucide-react';

const AssetNotesFormSection = ({ formData, handleChange, isSubmitting }) => {
  return (
    <Textarea
      label="Notes (Optional)"
      id="notes"
      name="notes"
      value={formData.notes}
      onChange={handleChange}
      placeholder="Add any relevant notes about the asset, maintenance history, etc."
      rows="4"
      icon={FileText}
      disabled={isSubmitting}
      className="dark:text-white"
    />
  );
};

export default AssetNotesFormSection;