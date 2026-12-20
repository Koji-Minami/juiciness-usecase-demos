import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useOrders } from '../context/OrderContext';
import { calculateTotals, formatDate, formatYen } from '../utils/totals';

export function InspectionListPage() {
  const { orders } = useOrders();
  const [query, setQuery] = useState('');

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

  return (
    <div className="space-y-4" data-testid="inspection-list-page">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">検収処理</h2>
        <p className="mt-1 text-sm text-slate-600">
          承認・発注済みで納品待ちの案件について、受入検収を記録します。
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex-1 text-sm text-slate-700">
          <span className="mb-1 block font-medium">検索</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="申請番号、件名、仕入先、納品先"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </label>
        <div className="rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <p className="text-slate-600">
            検収待ち: <span className="font-semibold tabular-nums text-slate-900">{pending.length}</span> 件
          </p>
          <p className="mt-1 text-slate-600">
            税込合計: <span className="font-semibold tabular-nums text-slate-900">{formatYen(totalInclTax)}</span>
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm" data-testid="inspection-table">
          <thead className="bg-slate-100 text-left text-xs font-semibold text-slate-700">
            <tr>
              <th className="px-3 py-2">申請番号</th>
              <th className="px-3 py-2">ステータス</th>
              <th className="px-3 py-2">件名</th>
              <th className="px-3 py-2">仕入先</th>
              <th className="px-3 py-2">納品先</th>
              <th className="px-3 py-2 text-right">税込合計</th>
              <th className="px-3 py-2">希望納期</th>
              <th className="px-3 py-2">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pending.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-slate-500">
                  検収待ちの発注はありません。
                </td>
              </tr>
            )}
            {pending.map((order) => {
              const { totalInclTax: lineTotal } = calculateTotals(order.lineItems);
              return (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-medium text-slate-900">{order.applicationNumber}</td>
                  <td className="px-3 py-2">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="max-w-xs px-3 py-2">
                    <p className="line-clamp-2 font-medium text-slate-900">{order.title}</p>
                  </td>
                  <td className="px-3 py-2 text-slate-700">{order.supplierName}</td>
                  <td className="px-3 py-2 text-slate-700">{order.deliveryLocation}</td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">{formatYen(lineTotal)}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-slate-700">{formatDate(order.desiredDeliveryDate)}</td>
                  <td className="px-3 py-2">
                    <Link
                      to={`/inspection/${order.id}`}
                      className="rounded border border-sky-700 bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
                      data-testid={`open-inspection-${order.applicationNumber}`}
                    >
                      検収入力
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}