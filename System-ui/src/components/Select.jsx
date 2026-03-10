// src/components/ui/Select.jsx
import React from 'react';
import { ChevronDown } from 'lucide-react';

const Select = React.forwardRef(
  (
    {
      label,
      name,
      value,
      onChange,
      options = [],              // ✅ safe default
      placeholder = 'Select an option',
      required,
      disabled,
      icon,
      error,
      className = '',
      hideLabel,
      loading = false,           // ✅ new prop
      ...props
    },
    ref
  ) => {
    const handleChange = (e) => {
      if (!onChange) return;
      const { name, value } = e.target;

      if (typeof onChange === 'function') {
        if (onChange.length === 1 && onChange.toString().includes('target')) {
          onChange({ target: { name, value } });
        } else {
          onChange(value);
        }
      }
    };

    const shouldShowLabel = label && !hideLabel;

    return (
      <div className={`w-full ${className}`}>
        {shouldShowLabel && (
          <label
            htmlFor={name}
            className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
          >
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 dark:text-gray-500 pointer-events-none">
              {icon}
            </div>
          )}

          {/* Select element */}
          <select
            id={name}
            name={name}
            ref={ref}
            value={value}
            onChange={handleChange}
            disabled={disabled || loading}
            className={`
              block w-full rounded-md border px-3 py-2 text-sm shadow-sm
              transition focus:outline-none focus:ring-2 focus:ring-blue-500
              ${icon ? 'pl-10' : ''}
              ${error ? 'border-red-500 ring-red-500' : 'border-gray-300 dark:border-gray-700'}
              bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100
              placeholder:text-gray-500 dark:placeholder:text-gray-400
              disabled:cursor-not-allowed disabled:opacity-60
              appearance-none pr-9
            `}
            {...props}
          >
            {placeholder && (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            )}

            {loading ? (
              <option disabled>Loading...</option>
            ) : options.length === 0 ? (
              <option disabled>No options available</option>
            ) : (
              options.map((groupOrOption, index) => {
                if (groupOrOption.options && Array.isArray(groupOrOption.options)) {
                  return (
                    <optgroup
                      key={`optgroup-${groupOrOption.label || index}`}
                      label={groupOrOption.label}
                    >
                      {groupOrOption.options.map((opt, optIndex) => (
                        <option key={`option-${opt.value || optIndex}`} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </optgroup>
                  );
                } else {
                  return (
                    <option
                      key={`option-${groupOrOption.value || index}`}
                      value={groupOrOption.value}
                    >
                      {groupOrOption.label}
                    </option>
                  );
                }
              })
            )}
          </select>

          <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-gray-400 dark:text-gray-300">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>

        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
