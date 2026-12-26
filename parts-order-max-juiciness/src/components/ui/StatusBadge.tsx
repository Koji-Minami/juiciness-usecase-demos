import { motion } from 'motion/react';
import { useLocale } from '../../i18n/LocaleProvider';
import type { OrderStatus } from '../../types/order';
import { specimenAttr } from '../../lib/ui/Specimen';

export function StatusBadge({ status, annotate = false }: { status: OrderStatus; annotate?: boolean }) {
  const { label } = useLocale();
  return (
    <motion.span
      layout
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 24 }}
      whileHover={{ scale: 1.12, rotate: -2 }}
      className="juicy-status-rainbow inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shadow-sm"
      {...(annotate
        ? specimenAttr('意味の曖昧化', '虹色ステータス', '状態の区別を色に頼れなくし、虹色が意味を薄める')
        : {})}
    >
      {label(status)}
    </motion.span>
  );
}
