import React from "react";
const Card = ({ title, description, icon, children }) => (
  <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
    <div className="flex items-center space-x-3 mb-4">
      {icon && React.createElement(icon, { className: "w-8 h-8 text-indigo-600" })}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </div>
    {children}
  </div>
);

export default Card