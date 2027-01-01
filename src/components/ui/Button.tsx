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
      'btn-sheen bg-zinc-950 text-[#f7f5f0] hover:bg-zinc-800 dark:bg-[#f4f3ee] dark:text-[#050505] dark:hover:bg-white',
    secondary:
      'border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#f4f3ee] dark:hover:bg-white/[0.09]',
    ghost:
      'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 dark:text-[#f4f3ee]/70 dark:hover:text-[#f4f3ee] dark:hover:bg-white/[0.06]',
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
