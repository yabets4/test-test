// src/components/ui/Input.jsx
import React from 'react';
import { AlertCircle } from 'lucide-react';

const Input = React.forwardRef(
  (
    {
      label,
      name,
      type = 'text',
      value,
      onChange,
      placeholder,
      required,
      disabled,
      icon,
      trailing,
      error,
      helpText,
      className = '',
      rows = 3, // For textarea
      hideLabel,
      ...props
    },
    ref
  ) => {
    const shouldShowLabel = label && !hideLabel;

    const baseClasses = `
      block w-full rounded-lg border-2 px-4 py-2.5 text-sm
      transition-all duration-200 ease-in-out
      focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500
      ${icon ? 'pl-10' : ''}
      ${error
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 bg-red-50/50 dark:bg-red-950/20'
        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
      }
      bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
      placeholder:text-gray-400 dark:placeholder:text-gray-500
      disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-50 dark:disabled:bg-gray-800
      shadow-sm hover:shadow-md focus:shadow-lg
    `;

    // Ensure value is always a string (prevents React crash)
    const safeValue = value ?? '';

    // Ensure onChange is always a function
    const safeOnChange = typeof onChange === 'function' ? onChange : () => { };

    let inputElement;

    if (type === 'textarea') {
      inputElement = (
        <textarea
          id={name}
          name={name}
          ref={ref}
          value={safeValue}
          onChange={safeOnChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          rows={rows}
          className={baseClasses}
          {...props}
        />
      );
    } else {
      inputElement = (
        <input
          id={name}
          name={name}
          type={type}
          ref={ref}
          value={safeValue}
          onChange={safeOnChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={baseClasses}
          {...props}
        />
      );
    }

    return (
      <div className={`w-full ${className}`}>
        {shouldShowLabel && (
          <label
            htmlFor={name}
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
          >
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
              {icon}
            </div>
          )}

          {inputElement}

          {error && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-red-500">
              <AlertCircle className="h-4 w-4" />
            </div>
          )}

          {trailing && (
            <div className="absolute inset-y-0 right-0 pr-8 flex items-center pointer-events-none">
              {trailing}
            </div>
          )}
        </div>

        {error && <p className="mt-2 text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
        {helpText && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{helpText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
