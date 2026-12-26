import { motion } from 'motion/react';
import { useLocale } from '../../i18n/LocaleProvider';
import type { OrderStatus, PurchaseOrder } from '../../types/order';
import { getCurrentApprovalStep } from '../../utils/approvalRoute';
import { StatusBadge } from './StatusBadge';

const rainbowHero = 'from-fuchsia-500 via-amber-400 to-sky-500 text-white shadow-fuchsia-500/50';

const heroTone: Record<OrderStatus, string> = {
  下書き: rainbowHero,
  承認待ち: rainbowHero,
  差し戻し: rainbowHero,
  検収待ち: rainbowHero,
  '承認済・発注済': rainbowHero,
};

export function JuicyStatusHero({ order }: { order: PurchaseOrder }) {
  const { t, label } = useLocale();
  const headline = (() => {
    if (order.status === '承認待ち') {
      const step = getCurrentApprovalStep(order.approvalSteps);
      if (step) return t('hero.rolePending', { role: label(step.role) });
    }
    if (order.status === '承認済・発注済') return label('承認済み・発注済み');
    return label(order.status);
  })();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.82, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 18 }}
      className="relative"
      data-testid="juicy-status-hero"
      data-specimen="注意の競合|ステータスのパルスとリング|詳細画面の主役表示が拡大と輪っかで常時脈打つ"
    >
      <span className={`juicy-status-hero-ring pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r ${heroTone[order.status]}`} />
      <div
        className={`juicy-status-hero relative overflow-hidden rounded-2xl bg-gradient-to-r px-5 py-3 shadow-xl ${heroTone[order.status]}`}
      >
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-90">{t('hero.current')}</p>
        <p className="mt-0.5 text-2xl font-black tracking-wide drop-shadow-sm sm:text-3xl">{headline}</p>
        <div className="mt-2">
          <StatusBadge status={order.status} />
        </div>
      </div>
    </motion.div>
  );
}
