import React from 'react';
import { DollarSign, Calendar, Clock, SquareCheckBig } from 'lucide-react';

const DetailItem = ({ icon, label, children }) => (
  <p className="flex items-center">
    {icon}
    <span className="font-medium mr-2 text-gray-900 dark:text-gray-100">{label}:</span>
    {children}
  </p>
);

const AssetFinancialInfo = ({ asset }) => (
  <>
    <h2 className="text-2xl font-semibold mt-6 mb-4 text-gray-700 dark:text-gray-200 border-b pb-2 border-gray-200 dark:border-gray-700">
      Financial & Depreciation
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
      <DetailItem icon={<Calendar className="w-4 h-4 mr-2" />} label="Acquisition Date">{asset.acquisitionDate}</DetailItem>
      <DetailItem icon={<DollarSign className="w-4 h-4 mr-2" />} label="Acquisition Value">${asset.acquisitionValue.toFixed(2)}</DetailItem>
      <DetailItem icon={<DollarSign className="w-4 h-4 mr-2" />} label="Current Value">${asset.currentValue.toFixed(2)}</DetailItem>
      <DetailItem icon={<SquareCheckBig className="w-4 h-4 mr-2" />} label="Depreciation Method">{asset.depreciationMethod}</DetailItem>
      <DetailItem icon={<Clock className="w-4 h-4 mr-2" />} label="Useful Life">{asset.usefulLifeYears} years</DetailItem>
    </div>
  </>
);

export default AssetFinancialInfo;