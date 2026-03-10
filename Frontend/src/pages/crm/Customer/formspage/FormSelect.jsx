const FormSelect = ({
  label,
  name,
  value,
  onChange,
  options,
  icon: Icon,
  required = false,
  disabled = false, // ✅ new prop
}) => (
  <div className="relative z-0 group">
    <label
      htmlFor={name}
      // Dark mode label text color
      className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
    >
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          {/* Dark mode icon color */}
          <Icon className="w-5 h-5 text-gray-400 dark:text-gray-500" />
        </div>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled} // ✅ respect disabled flag
        // Dark mode styling applied to select element
        className={`block w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2 text-zinc-900 dark:text-zinc-100 shadow-sm transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:ring-blue-400 dark:focus:border-blue-400 sm:text-sm ${Icon ? 'pl-10' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          // Note: Option background color can be tricky in dark mode and is often handled by the browser/OS, 
          // but the text color is inherited from the select element.
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  </div>
);

export default FormSelect;