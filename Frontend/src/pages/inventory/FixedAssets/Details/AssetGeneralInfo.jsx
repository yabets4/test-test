import React from 'react';
import { Tag, MapPin, QrCode, User } from 'lucide-react';

const DetailItem = ({ icon, label, children }) => (
  <p className="flex items-center">
    {icon}
    <span className="font-medium mr-2 text-gray-900 dark:text-gray-100">{label}:</span>
    {children}
  </p>
);

const AssetGeneralInfo = ({ asset, getStatusClass }) => (
  <>
    <h2 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200 border-b pb-2 border-gray-200 dark:border-gray-700">
      General Information
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
      <DetailItem label="ID">{asset.id}</DetailItem>
      <DetailItem icon={<Tag className="w-4 h-4 mr-2" />} label="Category">{asset.category}</DetailItem>
      <DetailItem icon={<MapPin className="w-4 h-4 mr-2" />} label="Location">{asset.location}</DetailItem>
      <p className="flex items-center">
        <span className="font-medium mr-2 text-gray-900 dark:text-gray-100">Status:</span>
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(asset.status)}`}>
          {asset.status}
        </span>
      </p>
      <DetailItem icon={<QrCode className="w-4 h-4 mr-2" />} label="Serial Number">{asset.serialNumber}</DetailItem>
      <DetailItem icon={<User className="w-4 h-4 mr-2" />} label="Assigned To">{asset.assignedTo || 'N/A'}</DetailItem>
    </div>
  </>
);

export default AssetGeneralInfo;