// src/pages/crm/customers/list component/StatusBadge.jsx
export default function StatusBadge({ status }) {
  const colorMap = {
    // Light Mode (Default) | Dark Mode
    New: "bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    Contacted: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    Qualified: "bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-300",
    Cold: "bg-gray-50 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    Converted: "bg-purple-50 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    "Follow-up Needed": "bg-red-50 text-red-700 dark:bg-red-900 dark:text-red-300", // added and updated
  };

  const baseStyle = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";

  return (
    <span className={`${baseStyle} ${colorMap[status] || "bg-gray-50 text-gray-700 dark:bg-gray-700 dark:text-gray-300"}`}>
      {status}
    </span>
  );
}