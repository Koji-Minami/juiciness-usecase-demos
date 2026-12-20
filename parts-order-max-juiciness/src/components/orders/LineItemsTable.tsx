import { motion } from 'motion/react';
import type { LineItem } from '../../types/order';
import { AnimatedYen } from '../../lib/ui/AnimatedYen';
import { formatYen, lineSubtotal } from '../../utils/totals';

export function LineItemsTable({ items, showFooter }: { items: LineItem[]; showFooter?: boolean }) {
  const subtotal = items.reduce((s, i) => s + lineSubtotal(i), 0);
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-gradient-to-r from-slate-100 to-slate-50 text-left text-xs font-semibold text-slate-700">
          <tr>
            <th className="px-3 py-2">部品コード</th>
            <th className="px-3 py-2">品名</th>
            <th className="px-3 py-2">型番</th>
            <th className="px-3 py-2 text-right">数量</th>
            <th className="px-3 py-2">単位</th>
            <th className="px-3 py-2 text-right">単価</th>
            <th className="px-3 py-2 text-right">行小計</th>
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
              <td className="px-3 py-2">{item.unit}</td>
              <td className="px-3 py-2 text-right tabular-nums">{formatYen(item.unitPrice)}</td>
              <td className="px-3 py-2 text-right tabular-nums font-medium">{formatYen(lineSubtotal(item))}</td>
            </motion.tr>
          ))}
        </tbody>
        {showFooter && (
          <tfoot className="bg-slate-50 text-sm">
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-medium text-slate-700">
                税抜合計
              </td>
              <td className="px-3 py-2 text-right font-semibold text-slate-900">
                <AnimatedYen value={subtotal} />
              </td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-medium text-slate-700">
                消費税（10%）
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-slate-900">
                <AnimatedYen value={tax} />
              </td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 py-2 text-right font-semibold text-slate-900">
                税込合計
              </td>
              <td className="px-3 py-2 text-right text-base font-bold text-blue-900">
                <AnimatedYen value={total} />
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}