import React from 'react';
import { Mail, Phone } from "lucide-react";

export default function ActionButtons() {
  return (
    <div className="mt-8 flex justify-center gap-4">
      <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200">
        <Mail className="w-5 h-5" /> Send Email
      </button>
      <button className="flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-semibold shadow-sm hover:bg-gray-100 transition-colors duration-200">
        <Phone className="w-5 h-5" /> Call Customer
      </button>
    </div>
  );
}
