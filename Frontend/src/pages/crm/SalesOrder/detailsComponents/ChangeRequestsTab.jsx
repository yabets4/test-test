import React from 'react';
import Button from '../../../../components/ui/Button';
import { Settings, Plus, Ban, Clock, CheckCircle, Info } from 'lucide-react';

export default function ChangeRequestsTab({ orderData, onInitiateChangeRequest, onInitiateCancellationRequest }) {
  const changeRequests = orderData.changeRequests || [];

  // Helper to get status badge styling and icon for change requests
  const getChangeRequestStatusDisplay = (status) => {
    let bgColor, textColor, darkBgColor, darkTextColor, Icon;
    switch (status) {
      case 'Pending Approval':
        bgColor = 'bg-yellow-100';
        textColor = 'text-yellow-800';
        darkBgColor = 'dark:bg-yellow-800/30';
        darkTextColor = 'dark:text-yellow-300';
        Icon = Clock;
        break;
      case 'Approved':
        bgColor = 'bg-green-100';
        textColor = 'text-green-800';
        darkBgColor = 'dark:bg-green-800/30';
        darkTextColor = 'dark:text-green-300';
        Icon = CheckCircle;
        break;
      case 'Rejected':
        bgColor = 'bg-red-100';
        textColor = 'text-red-800';
        darkBgColor = 'dark:bg-red-800/30';
        darkTextColor = 'dark:text-red-300';
        Icon = Ban;
        break;
      default:
        bgColor = 'bg-gray-100';
        textColor = 'text-gray-800';
        darkBgColor = 'dark:bg-gray-700';
        darkTextColor = 'dark:text-gray-300';
        Icon = Info;
    }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor} ${darkBgColor} ${darkTextColor}`}>
        <Icon className="w-3 h-3 mr-1" /> {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center justify-between dark:text-gray-100">
          <span className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-pink-600 dark:text-pink-400" /> Change & Cancellation Requests
          </span>
          <div className="flex gap-2">
						<Button 
							onClick={onInitiateChangeRequest} 
							variant="secondary" 
							size="sm" 
							icon={Plus}
							className="dark:text-gray-100 dark:border-gray-600 dark:hover:bg-gray-700" // Dark mode for outline button
						>
							New Change Request
						</Button>
						<Button 
							onClick={onInitiateCancellationRequest} 
							variant="secondary" 
							size="sm" 
							icon={Ban} 
							className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900/40" // Dark mode for danger outline button
						>
							Request Cancellation
						</Button>
          </div>
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Date</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Type</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Description</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Status</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Impact</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
              {changeRequests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 text-center italic dark:text-gray-400">No change requests for this order yet.</td>
                </tr>
              ) : (
                changeRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{request.date}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{request.type}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate dark:text-gray-300" title={request.description}>{request.description}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {getChangeRequestStatusDisplay(request.status)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{request.impact}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}