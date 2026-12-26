import { useLocale } from '../../i18n/LocaleProvider';
import type { LineItem } from '../../types/order';
import { lineSubtotal } from '../../utils/totals';

export function LineItemsTable({ items, showFooter }: { items: LineItem[]; showFooter?: boolean }) {
  const { t, label, formatYen } = useLocale();
  const subtotal = items.reduce((s, i) => s + lineSubtotal(i), 0);
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;

  return (
    <div className="overflow-x-auto rounded border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-100 text-left text-xs font-semibold text-slate-700">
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
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-3 py-2 text-slate-600">{item.partCode || '—'}</td>
              <td className="px-3 py-2 font-medium text-slate-900">{item.name}</td>
              <td className="px-3 py-2 text-slate-600">{item.modelNumber || '—'}</td>
              <td className="px-3 py-2 text-right tabular-nums">{item.quantity}</td>
              <td className="px-3 py-2">{label(item.unit)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{formatYen(item.unitPrice)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{formatYen(lineSubtotal(item))}</td>
            </tr>
          ))}
        </tbody>
        {showFooter && (
          <tfoot className="bg-slate-50 text-sm">
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-medium text-slate-700">
                {t('table.subtotal')}
              </td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-900">{formatYen(subtotal)}</td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-medium text-slate-700">
                {t('table.tax')}
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-slate-900">{formatYen(tax)}</td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-semibold text-slate-900">
                {t('table.total')}
              </td>
              <td className="px-3 py-2 text-right text-base font-bold tabular-nums text-slate-900">{formatYen(total)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
