import { useLocale } from '../../i18n/LocaleProvider';
import type { OrderStatus } from '../../types/order';

const styles: Record<OrderStatus, string> = {
  下書き: 'bg-slate-100 text-slate-700 border-slate-300',
  承認待ち: 'bg-amber-50 text-amber-900 border-amber-300',
  差し戻し: 'bg-rose-50 text-rose-900 border-rose-300',
  検収待ち: 'bg-sky-50 text-sky-900 border-sky-300',
  '承認済・発注済': 'bg-emerald-50 text-emerald-900 border-emerald-300',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label } = useLocale();
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${styles[status]}`}
    >
      {label(status)}
    </span>
  );
}
