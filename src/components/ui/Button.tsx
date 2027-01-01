import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const sizes =
    size === 'sm' ? 'px-3.5 py-1.5 text-xs gap-1.5' : 'px-4 py-2 text-sm gap-2';

  const variants = {
    primary:
      'btn-sheen bg-[var(--lx-metal)] text-[#08090B] hover:brightness-110',
    secondary:
      'border border-[var(--lx-border)] bg-[var(--lx-surface)] text-[var(--lx-text)] hover:border-[var(--lx-metal)]',
    ghost:
      'text-[var(--lx-muted)] hover:text-[var(--lx-text)] hover:bg-[var(--lx-elevated)]',
    danger:
      'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40',
  }[variant];

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${sizes} ${variants} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
