import { Plane, BriefcaseMedical, Home, Users, Laptop, Smartphone, Wrench, Info } from 'lucide-react';

export const getLeaveBalanceIcon = (type) => {
    switch (type) {
        case 'Annual Leave': return <Plane size={18} className="text-blue-500 dark:text-blue-400" />;
        case 'Sick Leave': return <BriefcaseMedical size={18} className="text-red-500 dark:text-red-400" />;
        case 'Maternity Leave': return <Home size={18} className="text-pink-500 dark:text-pink-400" />;
        case 'Paternity Leave': return <Users size={18} className="text-indigo-500 dark:text-indigo-400" />;
        default: return <Info size={18} className="text-gray-500 dark:text-gray-400" />;
    }
};


export const getAssetIcon = (assetName) => {
    const lowerCaseName = assetName.toLowerCase();
    if (lowerCaseName.includes('laptop')) return <Laptop size={18} className="text-green-500 dark:text-green-400" />;
    if (lowerCaseName.includes('mobile') || lowerCaseName.includes('phone')) return <Smartphone size={18} className="text-purple-500 dark:text-purple-400" />;
    return <Wrench size={18} className="text-gray-500 dark:text-gray-400" />;
};