import { Users, Megaphone, Star, CheckCircle, User } from "lucide-react";
import Select from "../../../../components/ui/Select";
import Input from "../../../../components/ui/input";

// Constants
import { salesReps, leadSources, statuses, priorities } from "./mockData";

export default function LeadDetailsSection({ lead, handleChange }) {
  return (
    <div className="space-y-5 p-5 border border-gray-200 rounded-lg bg-gray-50">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <User className="w-5 h-5 text-purple-600" /> Lead Details
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Select
          label="Assigned To"
          name="assignedTo"
          value={lead.assignedTo}
          onChange={handleChange}
          options={salesReps}
          required
          placeholder="Select a sales representative"
          icon={<Users className="h-5 w-5 text-gray-500" />}
        />
        <Select
          label="Lead Source"
          name="leadSource"
          value={lead.leadSource}
          onChange={handleChange}
          options={leadSources}
          required
          placeholder="How did they find us?"
          icon={<Megaphone className="h-5 w-5 text-gray-500" />}
        />
        <Input
          label="Referred By (Optional)"
          name="referredBy"
          value={lead.referredBy}
          onChange={handleChange}
          placeholder="Name of referrer"
          icon={<User className="h-5 w-5 text-gray-500" />}
        />
        <Select
          label="Status"
          name="status"
          value={lead.status}
          onChange={handleChange}
          options={statuses}
          placeholder="Set current status"
          icon={<CheckCircle className="h-5 w-5 text-gray-500" />}
        />
        <Select
          label="Priority"
          name="priority"
          value={lead.priority}
          onChange={handleChange}
          options={priorities}
          placeholder="Set priority level"
          icon={<Star className="h-5 w-5 text-gray-500" />}
        />
      </div>
    </div>
  );
}