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
        <span className="block text-xs font-medium text-zinc-600 dark:text-[#f4f3ee]/62 mb-1.5">
          {label}
        </span>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`w-full px-3.5 py-2 rounded-xl text-sm transition-colors border bg-white text-zinc-900 placeholder:text-zinc-400 dark:bg-[#111113] dark:text-[#f4f3ee] dark:placeholder:text-[#f4f3ee]/32 focus:outline-none ${
          error
            ? 'border-red-500 dark:border-red-500/80'
            : 'border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 dark:border-white/12 dark:hover:border-white/25 dark:focus:border-[#e04f2d]'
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
        <span className="block text-xs font-medium text-zinc-600 dark:text-[#f4f3ee]/62 mb-1.5">
          {label}
        </span>
      )}
      <textarea
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`w-full px-3.5 py-2.5 rounded-xl text-sm transition-colors border bg-white text-zinc-900 placeholder:text-zinc-400 dark:bg-[#111113] dark:text-[#f4f3ee] dark:placeholder:text-[#f4f3ee]/32 focus:outline-none resize-y ${
          error
            ? 'border-red-500 dark:border-red-500/80'
            : 'border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 dark:border-white/12 dark:hover:border-white/25 dark:focus:border-[#e04f2d]'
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
