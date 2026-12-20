import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedYen } from '../lib/ui/AnimatedYen';
import { JuicyButton, juicyHover, juicyTap } from '../lib/ui/JuicyButton';
import { JuicyCard } from '../lib/ui/JuicyCard';
import { burstMinorCelebration } from '../lib/ui/confetti';
import { useJuicinessLab } from '../lib/ui/lab/juicinessLabContext';
import { WAIT_MS } from '../lib/ui/lab/types';
import { specimenAttr } from '../lib/ui/Specimen';
import { interceptPlainClick, rowFromEventTarget, useSelectThenNavigate } from '../lib/ui/selectThenNavigate';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useOrders } from '../context/OrderContext';
import { useLocale } from '../i18n/LocaleProvider';
import type { OrderStatus, PurchaseOrder } from '../types/order';
import { STATUS_FILTER_TABS } from '../types/order';
import { employeeName, getCurrentApprovalStep } from '../utils/approvalRoute';
import { calculateTotals } from '../utils/totals';

type FilterKey = OrderStatus | 'すべて';

export function OrderListPage() {
  const { orders } = useOrders();
  const { t, label } = useLocale();
  const [filter, setFilter] = useState<FilterKey>('すべて');
  const [query, setQuery] = useState('');
  const { selectedId, go } = useSelectThenNavigate();
  const lab = useJuicinessLab();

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
    <motion.div
      className="space-y-4"
      animate={selectedId ? { opacity: 0.28, scale: 0.97, filter: 'blur(1.5px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.28 }}
    >
      <ListSectionTitle />

      <div
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
        {...specimenAttr('報酬のインフレ', '日常操作の紙吹雪', '下書き保存やフィルタ適用でも祝福が発火する')}
      >
        {STATUS_FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <motion.button
              key={tab.key}
              type="button"
              whileHover={juicyHover}
              whileTap={juicyTap}
              onClick={() => {
                setFilter(tab.key);
                burstMinorCelebration();
                lab.showToast('info', t('toast.filter', { label: label(tab.key) }));
              }}
              className={`juicy-layout-shift rounded-t-lg border px-3 py-2 text-sm transition-shadow ${
                active
                  ? 'juicy-filter-tab-active border-blue-500 bg-gradient-to-b from-blue-600 to-violet-600 font-bold text-white shadow-lg shadow-blue-500/40'
                  : 'border-transparent bg-slate-100 text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-900 hover:shadow-md'
              }`}
              {...(active
                ? specimenAttr('注意の競合', 'フィルタタブの跳ね', '選択中フィルタが常時跳ねて注意を奪う')
                : {})}
            >
              {label(tab.key)}
              <span
                className={`ml-1.5 rounded-full px-1.5 text-xs tabular-nums ${
                  active ? 'bg-white/25 text-white' : 'bg-slate-200'
                }`}
              >
                {counts[tab.key]}
              </span>
            </motion.button>
          );
        })}
      </div>

      <JuicyCard className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between" hoverLift={false}>
        <label className="flex-1 text-sm text-slate-700">
          <span className="mb-1 block font-medium">{t('list.search')}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('list.searchPlaceholder')}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </label>
        <JuicyButton
          variant="primary"
          data-testid="order-search-run"
          {...specimenAttr('待ち時間', '検索の演出ローディング', '結果表示の前に800ms待たせる')}
          onClick={() => {
            void lab.theatricalWait(WAIT_MS.action).then(() => {
              lab.showToast('success', t('toast.searchDone'));
            });
          }}
        >
          {t('list.searchRun')}
        </JuicyButton>
        <ListSummaryBar count={filtered.length} total={summaryTotal} />
      </JuicyCard>

      <OrderListTable filtered={filtered} selectedId={selectedId} onSelect={go} />
    </motion.div>
  );
}

function ListSectionTitle() {
  const { t } = useLocale();
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h2 className="text-xl font-bold text-slate-900">{t('list.heading')}</h2>
      <p className="mt-1 text-sm text-slate-600">{t('list.lead')}</p>
    </motion.div>
  );
}

function ListSummaryBar({ count, total }: { count: number; total: number }) {
  const { t } = useLocale();
  const unit = t('list.countUnit');
  return (
    <motion.div
      layout
      whileHover={{ scale: 1.04, rotate: 0.4 }}
      className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50/50 px-4 py-3 text-sm shadow-inner"
    >
      <p className="text-slate-600">
        {t('list.count')} <span className="font-semibold text-slate-900 tabular-nums">{count}</span>
        {unit ? ` ${unit}` : ''}
      </p>
      <p className="mt-1 text-slate-600">
        {t('list.totalIncl')}{' '}
        <span className="font-bold text-blue-900">
          <AnimatedYen value={total} annotate />
        </span>
      </p>
    </motion.div>
  );
}

function OrderListTable({
  filtered,
  selectedId,
  onSelect,
}: {
  filtered: PurchaseOrder[];
  selectedId: string | null;
  onSelect: (to: string, id: string, row: HTMLElement) => void;
}) {
  const { t, label, formatRole, formatDate } = useLocale();
  return (
    <div
      className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-md ring-1 ring-slate-900/5"
      {...specimenAttr('待ち時間', '行フライト', '遷移前に340ms待たせ、ロックは860ms続く')}
    >
      <table className="min-w-full divide-y divide-slate-200 text-sm" data-testid="order-list-table">
        <thead className="bg-slate-100 text-left text-xs font-semibold text-slate-700">
          <tr>
            <th className="px-3 py-2">{t('list.col.number')}</th>
            <th className="px-3 py-2">{t('list.col.status')}</th>
            <th className="px-3 py-2">{t('list.col.title')}</th>
            <th className="px-3 py-2">{t('list.col.supplier')}</th>
            <th className="px-3 py-2">{t('list.col.delivery')}</th>
            <th className="px-3 py-2 text-right">{t('list.col.total')}</th>
            <th className="px-3 py-2">{t('list.col.step')}</th>
            <th className="px-3 py-2">{t('list.col.dates')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.length === 0 && (
            <tr>
              <td colSpan={8} className="px-3 py-8 text-center text-slate-500">
                {t('list.empty')}
              </td>
            </tr>
          )}
          {filtered.map((order, index) => {
            const { totalInclTax } = calculateTotals(order.lineItems);
            const mainPart = order.lineItems[0]?.name ?? '—';
            const current = getCurrentApprovalStep(order.approvalSteps);
            const stepLabel = current ? formatRole(current.role, employeeName(current.approverEmployeeId)) : '—';
            const selected = selectedId === order.id;
            const openDetail = (row: HTMLElement) => onSelect(`/orders/${order.id}`, order.id, row);
            return (
              <motion.tr
                key={order.id}
                layout={!selected}
                initial={{ opacity: 0, y: 18 }}
                animate={selected ? { opacity: 0, y: 0 } : { opacity: 1, y: 0 }}
                whileHover={
                  selected
                    ? undefined
                    : {
                        backgroundColor: 'rgb(219 234 254)',
                        boxShadow: '0 14px 28px rgb(59 130 246 / 0.28), inset 0 0 0 2px rgb(96 165 250)',
                      }
                }
                transition={{ delay: index * 0.12, type: 'spring', stiffness: 420, damping: 22 }}
                className={`juicy-row-shift cursor-pointer ${selected ? 'opacity-0' : ''}`}
                onClick={(event) => openDetail(event.currentTarget)}
                {...(index === 0
                  ? specimenAttr('レイアウトの不安定さ', '行スタッガーとホバー拡大', '読み込みとホバーでクリック位置がずれる')
                  : {})}
              >
                <td className="px-3 py-2 whitespace-nowrap">
                  <Link
                    to={`/orders/${order.id}`}
                    className="font-semibold text-blue-700 hover:underline"
                    onClick={(event) => {
                      event.stopPropagation();
                      interceptPlainClick(event, () => {
                        const row = rowFromEventTarget(event.currentTarget);
                        if (row) openDetail(row);
                      });
                    }}
                  >
                    {order.applicationNumber}
                  </Link>
                </td>
                <td className="px-3 py-2">
                  <StatusBadge status={order.status} annotate={index === 0} />
                </td>
                <td className="max-w-xs px-3 py-2">
                  <p className="line-clamp-1 font-medium text-slate-900">{order.title}</p>
                  <p className="line-clamp-1 text-xs text-slate-500">{mainPart}</p>
                </td>
                <td className="px-3 py-2 text-slate-700">{order.supplierName}</td>
                <td className="px-3 py-2 text-slate-700">{label(order.deliveryLocation)}</td>
                <td className="px-3 py-2 text-right font-semibold text-slate-900">
                  <AnimatedYen value={totalInclTax} />
                </td>
                <td className="px-3 py-2 text-slate-700">{stepLabel}</td>
                <td className="px-3 py-2 text-xs whitespace-nowrap text-slate-600">
                  <p>{t('list.due')} {formatDate(order.desiredDeliveryDate)}</p>
                  <p className="text-slate-500">{t('list.updated')} {formatDate(order.updatedAt)}</p>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
