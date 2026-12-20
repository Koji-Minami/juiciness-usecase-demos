import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function JuicyCard({
  children,
  className = '',
  hoverLift = true,
}: {
  children: ReactNode;
  className?: string;
  hoverLift?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      whileHover={
        hoverLift
          ? { y: -8, scale: 1.02, rotate: -0.4, boxShadow: '0 18px 36px rgb(59 130 246 / 0.22)' }
          : undefined
      }
      className={`juicy-layout-shift rounded-xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function JuicyPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.section
      layout
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.04] ${className}`}
    >
      {children}
    </motion.section>
  );
}