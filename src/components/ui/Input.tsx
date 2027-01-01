import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <label className="block w-full" htmlFor={inputId}>
      {label && (
        <span className="block text-xs font-medium text-[var(--lx-muted)] mb-1.5">
          {label}
        </span>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`w-full px-3.5 py-2.5 rounded-xl text-sm transition-colors border bg-[var(--lx-elevated)] text-[var(--lx-text)] placeholder:text-[var(--lx-muted)]/60 focus:outline-none ${
          error
            ? 'border-red-500'
            : 'border-[var(--lx-border)] hover:border-[var(--lx-border-strong)] focus:border-[var(--lx-metal)]'
        } ${className}`}
        {...props}
      />
      {error && (
        <span className="block text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  id,
  className = '',
  ...props
}: TextareaProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <label className="block w-full" htmlFor={inputId}>
      {label && (
        <span className="block text-xs font-medium text-[var(--lx-muted)] mb-1.5">
          {label}
        </span>
      )}
      <textarea
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`w-full px-3.5 py-2.5 rounded-xl text-sm transition-colors border bg-[var(--lx-elevated)] text-[var(--lx-text)] placeholder:text-[var(--lx-muted)]/60 focus:outline-none resize-y ${
          error
            ? 'border-red-500'
            : 'border-[var(--lx-border)] hover:border-[var(--lx-border-strong)] focus:border-[var(--lx-metal)]'
        } ${className}`}
        {...props}
      />
      {error && (
        <span className="block text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
