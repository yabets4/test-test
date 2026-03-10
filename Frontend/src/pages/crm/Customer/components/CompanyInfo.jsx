import React from 'react';
import { Building2, Briefcase, Users, Globe } from "lucide-react";
import InfoRow from './InfoRow';

export default function CompanyInfo({ customer }) {
  return (
    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Building2 className="w-5 h-5 text-green-600" /> Company Details
      </h3>
      <div className="space-y-4">
        <InfoRow icon={Building2} label="Company Name" value={customer.company.name} />
        <InfoRow icon={Briefcase} label="Industry" value={customer.company.industry} />
        <InfoRow icon={Users} label="Company Size" value={customer.company.size} />
        <InfoRow icon={Globe} label="Location" value={customer.company.location} />
      </div>
    </div>
  );
}
