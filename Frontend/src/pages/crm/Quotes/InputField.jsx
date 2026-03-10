
const InputField = ({ label, name, value, onChange, type = "text", required, placeholder, icon: Icon, className = "", disabled = false }) => (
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
    <input
      type={type}
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      disabled={disabled}
      className={`
          w-full px-4 py-2.5 rounded-2xl border transition-all duration-300 font-medium text-sm
          border-slate-100 bg-white/50 text-slate-800 placeholder-slate-400
          focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50
          dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-100 dark:placeholder-slate-600
          ${disabled
          ? 'bg-slate-100/50 cursor-not-allowed text-slate-400 dark:bg-slate-800/50 dark:text-slate-500'
          : 'hover:border-slate-200 dark:hover:border-slate-600'
        } 
          ${className}
      `}
    />
  </div>
);

export default InputField;