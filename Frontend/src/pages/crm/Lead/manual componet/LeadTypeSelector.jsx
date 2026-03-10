import { Briefcase, Users } from "lucide-react";
import Select from "../../../../components/ui/Select";

export default function LeadTypeSelector({
  lead,
  existingLeads,
  selectedLeadId,
  handleChange,
  handleLeadSelect,
  isEditMode
}) {
  const isExisting = lead.leadType === "existing";

  // Ensure existingLeads is always an array
  const existingLeadOptions = Array.isArray(existingLeads)
    ? existingLeads.map(lead => ({
        value: lead.id,
        label: lead.label || lead.name || "Unnamed Lead",
      }))
    : [];

  return (
    <div className="space-y-5 p-5 border border-gray-200 rounded-lg bg-gray-50">
      <Select
        label="Lead Type"
        name="leadType"
        value={lead.leadType}
        onChange={handleChange}
        options={[
          { value: "individual", label: "Individual" },
          { value: "company", label: "Company" },
          { value: "existing", label: "Existing" }
        ]}
        required
        icon={<Briefcase className="h-5 w-5 text-gray-500" />}
        disabled={isEditMode}
      />

      {!isEditMode && isExisting && (
        <Select
          label="Select Existing Lead"
          name="selectedLead"
          value={selectedLeadId}
          onChange={handleLeadSelect}
          options={existingLeadOptions}
          required
          placeholder="Search and select an existing lead"
          icon={<Users className="h-5 w-5 text-gray-500" />}
          className="mt-4"
        />
      )}
    </div>
  );
}
