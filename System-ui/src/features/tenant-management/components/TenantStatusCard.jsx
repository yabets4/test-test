import { Building2, CircleCheck, Clock, Eye } from 'lucide-react';

const TenantStatusCard = ({
  tenantName = 'Acme Inc.',
  status = 'Active',
  lastUpdated = '2 hours ago',
  onViewDetails = () => console.log('Viewing details for', tenantName),
}) => {
  // Determine the status color based on the status string
  const statusColor = status === 'Active' ? 'text-green-600' : 'text-yellow-600';
  const statusBg = status === 'Active' ? 'bg-green-100' : 'bg-yellow-100';
  const statusText = status === 'Active' ? 'Active' : 'Pending';

  return (
    <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-gray-200 p-6">
      {/* Card Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Building2 size={24} />
          </div>
          <h3 className="text-xl font-bold text-gray-900">{tenantName}</h3>
        </div>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${statusBg}`}>
          <CircleCheck size={16} className={statusColor} />
          <span className={`text-sm font-medium ${statusColor}`}>{statusText}</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="mt-6 space-y-4">
        <div className="flex items-center space-x-2 text-gray-600">
          <Clock size={16} className="text-gray-400" />
          <span className="text-sm">Last updated: {lastUpdated}</span>
        </div>
      </div>

      {/* Card Footer */}
      <div className="mt-6 border-t border-gray-200 pt-6">
        <button
          onClick={onViewDetails}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <Eye size={20} />
          <span>View Details</span>
        </button>
      </div>
    </div>
  );
};

export default TenantStatusCard;
