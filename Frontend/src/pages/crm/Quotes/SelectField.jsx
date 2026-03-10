
const SelectField = ({ label, name, value, onChange, options = [], required, placeholder, icon: Icon, className = "", disabled = false }) => (
  <div className="relative group">
    <label
      htmlFor={name}
      className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1.5 flex items-center gap-2 uppercase tracking-widest ml-1"
    >
      {Icon && (
        <div className="p-1 rounded-md bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors group-focus-within:text-blue-500">
          <Icon size={14} />
        </div>
      )}
      {label}
      {required && <span className="text-rose-500 ml-1">*</span>}
    </label>
    <div className="relative">
      <select
        id={name}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`
          w-full px-4 py-2.5 rounded-2xl border appearance-none pr-10 transition-all duration-300 font-medium text-sm
          border-slate-100 bg-white/50 text-slate-800
          focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50
          dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-100
          ${disabled
            ? 'bg-slate-100/50 cursor-not-allowed text-slate-400 dark:bg-slate-800/50 dark:text-slate-500'
            : 'hover:border-slate-200 dark:hover:border-slate-600'
          } 
          ${className}
      `}
      >
        <option value="" className="dark:bg-slate-900">{placeholder || `Select ${label.toLowerCase()}...`}</option>
        {options.map((opt, i) => {
          const val = opt && typeof opt === 'object' ? opt.value : opt;
          const labelText = opt && typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={i} value={val ?? ''} className="dark:bg-slate-900 text-sm">
              {labelText}
            </option>
          );
        })}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 dark:text-slate-500">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 6.464 7.293 5.05 8.707 9.293 12.95z" />
        </svg>
      </div>
    </div>
  </div>
);

export default SelectField;