import React from 'react';
import { Calendar, Venus, Mars, Info } from "lucide-react";
import InfoRow from './InfoRow';

export default function PersonalInfo({ customer }) {
  const getGenderIcon = (gender) => {
    if (!gender) return null;
    const lowerGender = gender.toLowerCase();
    if (lowerGender === 'male') return Mars;
    if (lowerGender === 'female') return Venus;
    return null;
  };

  return (
    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Info className="w-5 h-5 text-purple-600" /> Personal Information
      </h3>
      <div className="space-y-4">
        <InfoRow icon={getGenderIcon(customer.gender)} label="Gender" value={customer.gender} />
        <InfoRow icon={Calendar} label="Birthday" value={customer.birthday} />
      </div>
    </div>
  );
}
