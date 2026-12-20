import { motion } from 'motion/react';
import type { OrderStatus, PurchaseOrder } from '../../types/order';
import { getCurrentApprovalStep } from '../../utils/approvalRoute';
import { StatusBadge } from './StatusBadge';

const heroTone: Record<OrderStatus, string> = {
  下書き: 'from-slate-600 via-slate-700 to-slate-800 text-white shadow-slate-500/40',
  承認待ち: 'from-amber-400 via-orange-500 to-rose-500 text-white shadow-amber-500/50',
  差し戻し: 'from-rose-500 via-pink-600 to-fuchsia-700 text-white shadow-rose-500/50',
  検収待ち: 'from-sky-400 via-blue-500 to-indigo-600 text-white shadow-sky-500/50',
  '承認済・発注済': 'from-emerald-400 via-teal-500 to-cyan-600 text-white shadow-emerald-500/50',
};

function headlineFor(order: PurchaseOrder): string {
  if (order.status === '承認待ち') {
    const step = getCurrentApprovalStep(order.approvalSteps);
    if (step) return `${step.role}承認待ち`;
  }
  if (order.status === '承認済・発注済') return '承認済み・発注済み';
  return order.status;
}

export function JuicyStatusHero({ order }: { order: PurchaseOrder }) {
  const headline = headlineFor(order);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.82, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 18 }}
      className="relative"
      data-testid="juicy-status-hero"
    >
      <span className={`juicy-status-hero-ring pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r ${heroTone[order.status]}`} />
      <div
        className={`juicy-status-hero relative overflow-hidden rounded-2xl bg-gradient-to-r px-5 py-3 shadow-xl ${heroTone[order.status]}`}
      >
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-90">現在のステータス</p>
        <p className="mt-0.5 text-2xl font-black tracking-wide drop-shadow-sm sm:text-3xl">{headline}</p>
        <div className="mt-2">
          <StatusBadge status={order.status} />
        </div>
      </div>
    </motion.div>
  );
}
