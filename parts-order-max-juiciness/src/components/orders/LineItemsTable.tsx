import { motion } from 'motion/react';
import { useLocale } from '../../i18n/LocaleProvider';
import type { LineItem } from '../../types/order';
import { AnimatedYen } from '../../lib/ui/AnimatedYen';
import { lineSubtotal } from '../../utils/totals';

export function LineItemsTable({ items, showFooter }: { items: LineItem[]; showFooter?: boolean }) {
  const { t, label, formatYen } = useLocale();
  const subtotal = items.reduce((s, i) => s + lineSubtotal(i), 0);
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;

  return (
    <div className="max-w-full min-w-0 overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
      <table className="w-full min-w-[44rem] divide-y divide-slate-200 text-sm">
        <thead className="bg-gradient-to-r from-slate-100 to-slate-50 text-left text-xs font-semibold text-slate-700">
          <tr>
            <th className="px-3 py-2">{t('table.partCode')}</th>
            <th className="px-3 py-2">{t('table.name')}</th>
            <th className="px-3 py-2">{t('table.model')}</th>
            <th className="px-3 py-2 text-right">{t('table.qty')}</th>
            <th className="px-3 py-2">{t('table.unit')}</th>
            <th className="px-3 py-2 text-right">{t('table.price')}</th>
            <th className="px-3 py-2 text-right">{t('table.lineTotal')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item, index) => (
            <motion.tr
              key={item.id}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: index * 0.04, type: 'spring', stiffness: 400, damping: 28 }}
              whileHover={{
                scale: 1.015,
                backgroundColor: 'rgb(237 233 254)',
                boxShadow: 'inset 0 0 0 2px rgb(167 139 250)',
              }}
            >
              <td className="px-3 py-2 text-slate-600">{item.partCode || '—'}</td>
              <td className="px-3 py-2 font-medium text-slate-900">{item.name}</td>
              <td className="px-3 py-2 text-slate-600">{item.modelNumber || '—'}</td>
              <td className="px-3 py-2 text-right tabular-nums">{item.quantity}</td>
              <td className="px-3 py-2">{label(item.unit)}</td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{formatYen(item.unitPrice)}</td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums font-medium">
                {formatYen(lineSubtotal(item))}
              </td>
            </motion.tr>
          ))}
        </tbody>
        {showFooter && (
          <tfoot className="bg-slate-50 text-sm">
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-medium text-slate-700">
                {t('table.subtotal')}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-slate-900">
                <AnimatedYen value={subtotal} />
              </td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-medium text-slate-700">
                {t('table.tax')}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-900">
                <AnimatedYen value={tax} />
              </td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-semibold text-slate-900">
                {t('table.total')}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right text-base font-bold text-blue-900">
                <AnimatedYen value={total} />
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}