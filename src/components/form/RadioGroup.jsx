import React from 'react';
import Badge from '../ui/Badge';

const RadioGroup = ({ name, options, value, onChange }) => {
  const groupLabelId = `${name}-label`;

  return (
    <div role="radiogroup" aria-labelledby={groupLabelId}>
      <span id={groupLabelId} className="sr-only">
        {name}
      </span>
      <div className="space-y-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`
              flex items-center gap-3 p-3 rounded-card border cursor-pointer
              transition-all duration-200
              ${
                option.disabled
                  ? 'opacity-50 cursor-not-allowed bg-ui-background'
                  : value === option.value
                    ? 'border-brand-primary bg-brand-primary/5'
                    : 'border-ui-border hover:border-brand-primary/50'
              }
            `}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => {
                if (!option.disabled) {
                  onChange(option.value);
                }
              }}
              disabled={option.disabled}
              className="w-4 h-4 text-brand-primary accent-brand-primary
                         focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
            />
            <span className="flex-1 text-sm font-medium text-brand-secondary">
              {option.label}
            </span>
            {option.badge && (
              <Badge variant="warning">{option.badge}</Badge>
            )}
          </label>
        ))}
      </div>
    </div>
  );
};

export default RadioGroup;
