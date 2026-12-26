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

export const juicyHover = {
  y: -6,
  scale: 1.08,
  rotate: -1.2,
  boxShadow: '0 14px 28px rgb(37 99 235 / 0.28)',
};

export const juicyTap = { y: 3, scale: 0.9, rotate: 1 };

type JuicyButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: Variant;
  children: ReactNode;
  className?: string;
};

export function JuicyButton({ variant = 'secondary', children, className = '', ...rest }: JuicyButtonProps) {
  return (
    <motion.button
      type="button"
      whileHover={juicyHover}
      whileTap={juicyTap}
      transition={{ type: 'spring', stiffness: 520, damping: 16, mass: 0.55 }}
      className={`juicy-layout-shift rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${variantClass[variant]} ${className}`}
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
    slate: 'border-transparent bg-gradient-to-r from-violet-600 via-blue-600 to-fuchsia-500 font-bold text-white shadow-lg shadow-violet-500/40',
    blue: 'border-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 font-bold text-white shadow-lg shadow-blue-500/40',
    sky: 'border-transparent bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 font-bold text-white shadow-lg shadow-sky-500/40',
  };
  const idleMap = {
    slate: 'border-slate-300 bg-white text-slate-800 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-900',
    blue: 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700',
    sky: 'border-sky-600 bg-white text-sky-800 hover:border-sky-400 hover:bg-sky-50',
  };
  return `rounded-lg border px-3 py-1.5 text-sm ${active ? activeMap[accent] : idleMap[accent]}`;
}

export function JuicyNavLink({ children, className = '', active }: JuicyLinkMotionProps & { href?: string }) {
  return (
    <motion.span
      animate={active ? { y: [0, -3, 0] } : { y: 0 }}
      transition={active ? { duration: 1.15, repeat: Infinity, ease: 'easeInOut' } : undefined}
      whileHover={
        active
          ? { scale: 1.1 }
          : { y: -6, scale: 1.1, rotate: -2, boxShadow: '0 12px 24px rgb(124 58 237 / 0.28)' }
      }
      whileTap={{ scale: 0.92 }}
      className={`inline-block ${active ? 'juicy-tab-selected' : ''} ${className}`}
      data-juicy-nav-active={active ? 'true' : undefined}
    >
      {children}
    </motion.span>
  );
}