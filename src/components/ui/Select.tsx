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
        <span className="block text-xs font-medium text-zinc-600 dark:text-[#f4f3ee]/62 mb-1.5">
          {label}
        </span>
      )}
      <select
        id={selectId}
        className={`w-full px-3.5 py-2 rounded-xl text-sm transition-colors border border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 focus:border-zinc-900 dark:border-white/12 dark:bg-[#111113] dark:text-[#f4f3ee] dark:hover:border-white/25 dark:focus:border-[#e04f2d] focus:outline-none cursor-pointer ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-white text-zinc-900 dark:bg-[#111113] dark:text-[#f4f3ee]"
          >
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
