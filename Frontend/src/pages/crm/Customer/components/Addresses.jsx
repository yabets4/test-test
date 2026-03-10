import React from 'react';
import { MapPin } from "lucide-react";
import InfoRow from './InfoRow';

export default function Addresses({ customer }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
      {/* Billing Address */}
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-orange-600" /> Billing Address
        </h3>
        <InfoRow label="Address" value={customer.addresses.billing} />
      </div>

      {/* Shipping Address */}
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-orange-600" /> Shipping Address
        </h3>
        <InfoRow label="Address" value={customer.addresses.shipping} />
      </div>
    </div>
  );
}
