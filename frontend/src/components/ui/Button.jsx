import React from 'react';

const VARIANTS = {
  primary:
    'bg-zinc-50 text-zinc-950 hover:bg-zinc-200 border border-white/10 shadow-sm',
  glass:
    'border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/[0.18] text-zinc-100',
  emerald:
    'border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300',
  danger:
    'border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300',
  ghost:
    'border border-transparent bg-transparent hover:bg-white/[0.06] text-zinc-400 hover:text-zinc-100',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-xs rounded-lg gap-2',
  lg: 'px-5 py-2.5 text-sm rounded-lg gap-2',
};

/**
 * Polymorphic Button component matching the Linear/Vercel-inspired SkillForge OS design system.
 */
export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const variantClasses = VARIANTS[variant] || VARIANTS.primary;
  const sizeClasses = SIZES[size] || SIZES.md;
  const widthClass = fullWidth ? 'w-full' : '';
  const isDisabled = disabled || loading;

  return (
    <Component
      disabled={Component === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      className={`inline-flex items-center justify-center font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${widthClass} ${className}`}
      {...rest}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </Component>
  );
}
