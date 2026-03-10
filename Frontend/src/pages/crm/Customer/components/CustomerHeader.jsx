import React from 'react';
import { User, Mail, Phone } from "lucide-react";

export default function CustomerHeader({ customer }) {
  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-gray-200 mb-6">
      <div className="relative">
        <img
          src={customer.photo || 'https://via.placeholder.com/150/F3F4F6/9CA3AF?text=User'}
          alt={customer.name}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-blue-100 shadow-lg"
        />
        <span className="absolute bottom-1 right-1 block w-4 h-4 rounded-full bg-green-500 border-2 border-white"></span>
      </div>
      <div className="text-center sm:text-left flex-grow">
        <h2 className="text-3xl font-extrabold text-gray-900 flex items-center justify-center sm:justify-start gap-2 mb-2">
          <User className="w-6 h-6 text-blue-600" />
          {customer.name}
        </h2>
        <div className="flex flex-col sm:flex-row items-center sm:items-start sm:justify-start gap-3 text-gray-600">
          <span className="flex items-center gap-2 text-md">
            <Mail className="w-5 h-5 text-gray-500" /> {customer.email}
          </span>
          <span className="hidden sm:inline-block text-gray-400">|</span>
          <span className="flex items-center gap-1 text-md">
            <Phone className="w-5 h-5 text-gray-500" /> {customer.phone}
          </span>
        </div>
        <p className="text-md text-gray-500 mt-2">Customer ID: <span className="font-semibold text-gray-700">{customer.id || 'N/A'}</span></p>
      </div>
    </div>
  );
}
