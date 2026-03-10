import { User, Phone, Mail, Building2, MapPin, Briefcase } from "lucide-react";
import Input from "../../../../components/ui/input";

export default function ContactInformationSection({ lead, handleChange, selectedLeadId }) {
  const leadType = lead?.leadType?.toLowerCase() || "";
  const isIndividual = leadType === "individual";
  const isCompany = leadType === "company";
  const isExisting = leadType === "existing";
  const isReadOnly = isExisting && selectedLeadId !== "";


  return (
    <div className="space-y-5 p-5 border border-gray-200 rounded-lg bg-gray-50">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <User className="w-5 h-5 text-blue-600" /> Contact Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {isIndividual && (
          <Input
            label="Full Name"
            name="name" 
            value={lead.name}
            onChange={handleChange}
            required
            placeholder="e.g., John Doe"
            icon={<User className="h-5 w-5 text-gray-500" />}
            readOnly={isReadOnly}
            className="md:col-span-2"
          />
        )}
        {isCompany && (
          <>
            <Input
              label="Company Name"
              name="companyName"
              value={lead.companyName}
              onChange={handleChange}
              required
              placeholder="e.g., ABC Interiors PLC"
              icon={<Building2 className="h-5 w-5 text-gray-500" />}
              readOnly={isReadOnly}
            />
            <Input
              label="Company Contact Person Name"
              name="companyContactName"
              value={lead.companyContactName}
              onChange={handleChange}
              required
              placeholder="e.g., Jane Doe"
              icon={<User className="h-5 w-5 text-gray-500" />}
              readOnly={isReadOnly}
            />
            <Input
              label="Company Contact Person Email"
              name="companyContactEmail"
              value={lead.companyContactEmail}
              onChange={handleChange}
              placeholder="e.g., contact@abcinteriors.com"
              icon={<Mail className="h-5 w-5 text-gray-500" />}
              type="email"
              readOnly={isReadOnly}
            />
            <Input
              label="Company Contact Person Job Title"
              name="companyContactJobTitle"
              value={lead.companyContactJobTitle}
              onChange={handleChange}
              placeholder="e.g., CEO or Head of Procurement"
              icon={<Briefcase className="h-5 w-5 text-gray-500" />}
              readOnly={isReadOnly}
            />
          </>
        )}
        <Input
          label="Primary Phone"
          name="phonePrimary"
          value={lead.phonePrimary}
          onChange={handleChange}
          required
          placeholder="e.g., +251912345678"
          icon={<Phone className="h-5 w-5 text-gray-500" />}
          type="tel"
          readOnly={isReadOnly}
        />
        <Input
          label="Email"
          name="email"
          value={lead.email}
          onChange={handleChange}
          placeholder="e.g., john.doe@example.com"
          icon={<Mail className="h-5 w-5 text-gray-500" />}
          type="email"
          readOnly={isReadOnly}
        />
        <Input
          label="Address (Optional)"
          name="address"
          value={lead.address}
          onChange={handleChange}
          placeholder="e.g., Bole Rd, Addis Ababa"
          icon={<MapPin className="h-5 w-5 text-gray-500" />}
          className="md:col-span-2"
          readOnly={isReadOnly}
        />
      </div>
    </div>
  );
}