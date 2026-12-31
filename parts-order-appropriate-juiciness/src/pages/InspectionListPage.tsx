import { useCallback, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { InlineCompletionBanner, readCompletionNotice } from '../components/ui/InlineCompletionBanner';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useOrders } from '../context/OrderContext';
import { useLocale } from '../i18n/LocaleProvider';
import { useClickableRow } from '../lib/ui/clickableRow';
import { calculateTotals } from '../utils/totals';
import type { PurchaseOrder } from '../types/order';

export function InspectionListPage() {
  const { orders } = useOrders();
  const { t, formatYen } = useLocale();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(() => readCompletionNotice(location.state));
  const closeNotice = useCallback(() => setNotice(null), []);

  const pending = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => o.status === '検収待ち')
      .filter((o) => {
        if (!q) return true;
        const haystack = `${o.applicationNumber} ${o.title} ${o.supplierName} ${o.deliveryLocation}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => new Date(a.desiredDeliveryDate).getTime() - new Date(b.desiredDeliveryDate).getTime());
  }, [orders, query]);

  const totalInclTax = pending.reduce((sum, o) => sum + calculateTotals(o.lineItems).totalInclTax, 0);
  const unit = t('list.countUnit');

  return (
    <div className="space-y-4" data-testid="inspection-list-page">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">{t('inspect.heading')}</h2>
        <p className="mt-1 text-sm text-slate-600">{t('inspect.lead')}</p>
      </div>

      {notice && <InlineCompletionBanner message={notice} onClose={closeNotice} />}

      <div className="flex flex-col gap-3 rounded border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex-1 text-sm text-slate-700">
          <span className="mb-1 block font-medium">{t('list.search')}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('inspect.searchPlaceholder')}
            className="tactile-focus w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </label>
        <div className="rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <p className="text-slate-600">
            {t('inspect.pendingCount')} <span className="font-semibold tabular-nums text-slate-900">{pending.length}</span>
            {unit ? ` ${unit}` : ''}
          </p>
          <p className="mt-1 text-slate-600">
            {t('inspect.total')} <span className="font-semibold tabular-nums text-slate-900">{formatYen(totalInclTax)}</span>
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm" data-testid="inspection-table">
          <thead className="bg-slate-100 text-left text-xs font-semibold text-slate-700">
            <tr>
              <th className="px-3 py-2">{t('list.col.number')}</th>
              <th className="px-3 py-2">{t('list.col.status')}</th>
              <th className="px-3 py-2">{t('inspect.col.title')}</th>
              <th className="px-3 py-2">{t('list.col.supplier')}</th>
              <th className="px-3 py-2">{t('list.col.delivery')}</th>
              <th className="px-3 py-2 text-right">{t('list.col.total')}</th>
              <th className="px-3 py-2">{t('inspect.col.due')}</th>
              <th className="px-3 py-2">{t('inspect.col.action')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pending.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-slate-500">
                  {t('inspect.empty')}
                </td>
              </tr>
            )}
            {pending.map((order) => (
              <InspectionListRow key={order.id} order={order} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InspectionListRow({ order }: { order: PurchaseOrder }) {
  const { t, label, formatDate, formatYen } = useLocale();
  const rowOpen = useClickableRow(`/inspection/${order.id}`);
  const { totalInclTax: lineTotal } = calculateTotals(order.lineItems);

  return (
    <tr
      className="tactile-color tactile-row-open"
      data-testid={`inspection-row-${order.applicationNumber}`}
      {...rowOpen}
    >
      <td className="px-3 py-2 font-medium text-slate-900">{order.applicationNumber}</td>
      <td className="px-3 py-2">
        <StatusBadge status={order.status} />
      </td>
      <td className="max-w-xs px-3 py-2">
        <p className="line-clamp-2 font-medium text-slate-900">{order.title}</p>
      </td>
      <td className="px-3 py-2 text-slate-700">{order.supplierName}</td>
      <td className="px-3 py-2 text-slate-700">{label(order.deliveryLocation)}</td>
      <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">{formatYen(lineTotal)}</td>
      <td className="px-3 py-2 whitespace-nowrap text-slate-700">{formatDate(order.desiredDeliveryDate)}</td>
      <td className="px-3 py-2">
        <Link
          to={`/inspection/${order.id}`}
          className="tactile-press relative z-10 rounded border border-sky-700 bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
          data-testid={`open-inspection-${order.applicationNumber}`}
          onClick={(event) => event.stopPropagation()}
        >
          {t('inspect.open')}
        </Link>
      </td>
    </tr>
  );
}
