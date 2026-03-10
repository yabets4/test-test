import React from "react";

const FormTextarea = ({ label, name, value, onChange, placeholder, rows = 3, icon: Icon }) => (
  <div className="relative z-0 group">
    <label
      htmlFor={name}
      // Dark mode label text color
      className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
    >
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute top-4 left-0 flex items-start pl-3 pointer-events-none">
          {/* Dark mode icon color */}
          <Icon className="w-5 h-5 text-gray-400 dark:text-gray-500" />
        </div>
      )}
      <textarea
        name={name}
        id={name}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        rows={rows}
        className={`block w-full rounded-xl border border-zinc-200 dark:border-zinc-800 
    bg-white dark:bg-zinc-900 px-4 py-2 text-zinc-900 dark:text-zinc-100 
    placeholder-zinc-400 dark:placeholder-zinc-500 
    shadow-sm transition-all duration-300 
    focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
    dark:focus:ring-blue-400 dark:focus:border-blue-400 
    sm:text-sm ${Icon ? 'pl-10' : ''}`}
      />
    </div>
  </div>
);
export default FormTextarea;