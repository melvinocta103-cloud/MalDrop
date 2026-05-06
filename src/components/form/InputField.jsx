// FILE: src/components/form/InputField.jsx
import React from 'react';

const InputField = ({
  label,
  id,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  disabled = false,
}) => {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className={`block text-sm font-medium text-brand-secondary ${disabled ? 'opacity-50' : ''}`}
      >
        {label}
        {required && <span className="text-state-error ml-0.5">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={`
          w-full px-3 py-2.5 text-sm text-brand-secondary
          bg-ui-surface border rounded-card
          placeholder:text-ui-muted
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent
          ${error ? 'border-state-error' : 'border-ui-border'}
          ${disabled ? 'opacity-50 cursor-not-allowed bg-ui-background' : ''}
        `}
      />
      {error && (
        <span className="text-xs text-state-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default InputField;
