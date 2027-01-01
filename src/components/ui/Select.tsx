import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
}

export function Select({
  label,
  options,
  id,
  className = '',
  ...props
}: SelectProps) {
  const selectId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <label className="block w-full" htmlFor={selectId}>
      {label && (
        <span className="block text-xs font-medium text-[var(--lx-muted)] mb-1.5">
          {label}
        </span>
      )}
      <select
        id={selectId}
        className={`w-full px-3.5 py-2.5 rounded-xl text-sm transition-colors border border-[var(--lx-border)] bg-[var(--lx-elevated)] text-[var(--lx-text)] hover:border-[var(--lx-border-strong)] focus:border-[var(--lx-metal)] focus:outline-none cursor-pointer ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[var(--lx-elevated)] text-[var(--lx-text)]"
          >
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
