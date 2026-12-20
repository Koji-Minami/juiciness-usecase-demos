import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useOrders } from '../context/OrderContext';
import type { OrderStatus, PurchaseOrder } from '../types/order';
import { STATUS_FILTER_TABS } from '../types/order';
import { getCurrentApprovalStepLabel } from '../utils/approvalRoute';
import { calculateTotals, formatDate, formatYen } from '../utils/totals';

type FilterKey = OrderStatus | 'すべて';

export function OrderListPage() {
  const { orders } = useOrders();
  const [filter, setFilter] = useState<FilterKey>('すべて');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<FilterKey, number> = {
      すべて: orders.length,
      下書き: 0,
      承認待ち: 0,
      差し戻し: 0,
      検収待ち: 0,
      '承認済・発注済': 0,
    };
    for (const o of orders) map[o.status] += 1;
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => (filter === 'すべて' ? true : o.status === filter))
      .filter((o) => {
        if (!q) return true;
        const partsText = o.lineItems.map((l) => `${l.name} ${l.modelNumber}`).join(' ');
        const haystack = `${o.applicationNumber} ${o.title} ${partsText} ${o.supplierName}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [orders, filter, query]);

  const summaryTotal = filtered.reduce((sum, o) => sum + calculateTotals(o.lineItems).totalInclTax, 0);

  return (
    <div className="space-y-4">
      <ListSectionTitle />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {STATUS_FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-t border px-3 py-2 text-sm ${
              filter === tab.key
                ? 'border-slate-300 border-b-white bg-white font-semibold text-slate-900'
                : 'border-transparent bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            {tab.label}
            <span className="ml-1.5 rounded bg-slate-200 px-1.5 text-xs tabular-nums">{counts[tab.key]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex-1 text-sm text-slate-700">
          <span className="mb-1 block font-medium">検索</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="申請番号、件名、部品名・型番、仕入先"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </label>
        <ListSummaryBar count={filtered.length} total={summaryTotal} />
      </div>

      <OrderListTable filtered={filtered} />
    </div>
  );
}

function ListSectionTitle() {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">申請済み発注の承認状況</h2>
      <p className="mt-1 text-sm text-slate-600">発注申請の一覧表示、詳細確認、承認シミュレーションが行えます。</p>
    </div>
  );
}

function ListSummaryBar({ count, total }: { count: number; total: number }) {
  return (
    <div className="rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
      <p className="text-slate-600">
        表示件数: <span className="font-semibold text-slate-900 tabular-nums">{count}</span> 件
      </p>
      <p className="mt-1 text-slate-600">
        税込合計金額: <span className="font-semibold text-slate-900 tabular-nums">{formatYen(total)}</span>
      </p>
    </div>
  );
}

function OrderListTable({ filtered }: { filtered: PurchaseOrder[] }) {
  return (
    <div className="overflow-x-auto rounded border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm" data-testid="order-list-table">
        <thead className="bg-slate-100 text-left text-xs font-semibold text-slate-700">
          <tr>
            <th className="px-3 py-2">申請番号</th>
            <th className="px-3 py-2">ステータス</th>
            <th className="px-3 py-2">件名・主要部品</th>
            <th className="px-3 py-2">仕入先</th>
            <th className="px-3 py-2">納品先</th>
            <th className="px-3 py-2 text-right">税込合計</th>
            <th className="px-3 py-2">承認ステップ</th>
            <th className="px-3 py-2">希望納期 / 更新日</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.length === 0 && (
            <tr>
              <td colSpan={8} className="px-3 py-8 text-center text-slate-500">
                該当する発注はありません。
              </td>
            </tr>
          )}
          {filtered.map((order) => {
            const { totalInclTax } = calculateTotals(order.lineItems);
            const mainPart = order.lineItems[0]?.name ?? '—';
            return (
              <tr key={order.id} className="hover:bg-slate-50">
                <td className="px-3 py-2 whitespace-nowrap">
                  <Link to={`/orders/${order.id}`} className="font-medium text-blue-700 hover:underline">
                    {order.applicationNumber}
                  </Link>
                </td>
                <td className="px-3 py-2">
                  <StatusBadge status={order.status} />
                </td>
                <td className="max-w-xs px-3 py-2">
                  <p className="line-clamp-1 font-medium text-slate-900">{order.title}</p>
                  <p className="line-clamp-1 text-xs text-slate-500">{mainPart}</p>
                </td>
                <td className="px-3 py-2 text-slate-700">{order.supplierName}</td>
                <td className="px-3 py-2 text-slate-700">{order.deliveryLocation}</td>
                <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">{formatYen(totalInclTax)}</td>
                <td className="px-3 py-2 text-slate-700">{getCurrentApprovalStepLabel(order.approvalSteps)}</td>
                <td className="px-3 py-2 text-xs whitespace-nowrap text-slate-600">
                  <p>納期: {formatDate(order.desiredDeliveryDate)}</p>
                  <p className="text-slate-500">更新: {formatDate(order.updatedAt)}</p>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}