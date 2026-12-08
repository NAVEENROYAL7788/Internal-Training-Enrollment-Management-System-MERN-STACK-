import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-400 hover:via-violet-400 hover:to-purple-400 text-white font-semibold border border-indigo-300/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_0_24px_rgba(99,102,241,0.35)]',
  glass:
    'border border-indigo-400/20 bg-indigo-950/40 hover:bg-indigo-900/45 hover:border-indigo-400/35 text-slate-100 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(199,210,254,0.08)]',
  emerald:
    'border border-emerald-400/30 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300',
  danger:
    'border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300',
  ghost:
    'border border-indigo-400/15 bg-white/[0.03] hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-400/35 text-slate-300',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-xs rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-sm rounded-xl gap-2',
};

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

  const MotionComp = Component === 'button' ? motion.button : Component;
  const tapProps =
    Component === 'button' && !isDisabled ? { whileTap: { scale: 0.97 } } : {};

  return (
    <MotionComp
      {...tapProps}
      disabled={Component === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      className={`inline-flex items-center justify-center font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${widthClass} ${className}`}
      {...rest}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </MotionComp>
  );
}
