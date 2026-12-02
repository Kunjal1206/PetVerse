import React, { forwardRef } from 'react';

const Select = forwardRef(({
  label,
  error,
  helperText,
  options = [],
  className = '',
  id,
  required,
  children,
  ...props
}, ref) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[11px] font-semibold text-charcoal-500 uppercase tracking-wider mb-1.5"
        >
          {label} {required && <span className="text-rose-600">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          className={`w-full h-10 rounded-xl border bg-white text-charcoal-900 px-3.5 text-sm transition-all duration-150 cursor-pointer ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
              : 'border-charcoal-200 hover:border-charcoal-300 focus:border-forest focus:ring-2 focus:ring-forest/20'
          } ${className}`}
          {...props}
        >
          {children ? (
            children
          ) : (
            options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          )}
        </select>
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-600 font-medium">{error}</p>}
      {helperText && !error && <p className="mt-1.5 text-xs text-charcoal-500">{helperText}</p>}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
