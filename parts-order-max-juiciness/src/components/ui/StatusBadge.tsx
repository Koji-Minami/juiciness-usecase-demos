import { motion } from 'motion/react';
import type { OrderStatus } from '../../types/order';

const styles: Record<OrderStatus, string> = {
  下書き: 'bg-slate-100 text-slate-700 border-slate-300',
  承認待ち: 'bg-amber-50 text-amber-900 border-amber-300',
  差し戻し: 'bg-rose-50 text-rose-900 border-rose-300',
  検収待ち: 'bg-sky-50 text-sky-900 border-sky-300',
  '承認済・発注済': 'bg-emerald-50 text-emerald-900 border-emerald-300',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <motion.span
      layout
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 24 }}
      whileHover={{ scale: 1.12, rotate: -2 }}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shadow-sm ${styles[status]}`}
    >
      {status}
    </motion.span>
  );
}