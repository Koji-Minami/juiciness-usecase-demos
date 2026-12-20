import { motion, type HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'nav';

const variantClass: Record<Variant, string> = {
  primary:
    'border-blue-600 bg-gradient-to-b from-blue-500 to-blue-700 text-white shadow-md shadow-blue-500/30 hover:from-blue-600 hover:to-blue-800',
  secondary: 'border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50',
  success:
    'border-emerald-700 bg-gradient-to-b from-emerald-500 to-emerald-700 text-white shadow-md shadow-emerald-500/25 hover:from-emerald-600 hover:to-emerald-800',
  danger: 'border-rose-700 bg-white text-rose-800 shadow-sm hover:bg-rose-50',
  ghost: 'border-transparent bg-transparent text-slate-700 hover:bg-slate-100',
  nav: 'border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50',
};

type JuicyButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: Variant;
  children: ReactNode;
  className?: string;
};

export function JuicyButton({ variant = 'secondary', children, className = '', ...rest }: JuicyButtonProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ y: 2, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.55 }}
      className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${variantClass[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

type JuicyLinkMotionProps = {
  children: ReactNode;
  className?: string;
  active?: boolean;
};

export function juicyNavLinkClass(active: boolean, accent: 'slate' | 'blue' | 'sky' = 'slate') {
  const activeMap = {
    slate: 'border-slate-800 bg-slate-800 text-white shadow-lg shadow-slate-900/20',
    blue: 'border-blue-700 bg-blue-700 text-white shadow-lg shadow-blue-600/30',
    sky: 'border-sky-700 bg-sky-700 text-white shadow-lg shadow-sky-600/30',
  };
  const idleMap = {
    slate: 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
    blue: 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700',
    sky: 'border-sky-600 bg-white text-sky-800 hover:bg-sky-50',
  };
  return `rounded-lg border px-3 py-1.5 text-sm ${active ? activeMap[accent] : idleMap[accent]}`;
}

export function JuicyNavLink({ children, className, active }: JuicyLinkMotionProps & { href?: string }) {
  return (
    <motion.span
      whileHover={active ? undefined : { y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`inline-block ${className}`}
      data-juicy-nav-active={active ? 'true' : undefined}
    >
      {children}
    </motion.span>
  );
}