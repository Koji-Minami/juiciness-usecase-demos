import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LineItemsTable } from '../components/orders/LineItemsTable';
import { NowLoadingCutin } from '../components/ui/NowLoadingCutin';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useOrders } from '../context/OrderContext';
import { employees } from '../data/employees';
import { useLocale } from '../i18n/LocaleProvider';
import { NudgeGroup, NudgeHint, NudgeSummaryHint, useNudgeGroup, useNudgeTarget } from '../lib/ui/nudge';
import { useConfirmCutin } from '../lib/ui/useConfirmCutin';
import type { InspectionResult } from '../types/order';
import {
  applyInspectionAcceptance,
  applyInspectionRejection,
  buildInspectionDraft,
  validateInspectionDraft,
  type InspectionDraft,
} from '../utils/inspection';

export function InspectionDetailPage() {
  return (
    <NudgeGroup>
      <InspectionDetailPageInner />
    </NudgeGroup>
  );
}

function InspectionDetailPageInner() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrder, upsertOrder } = useOrders();
  const { t, label, translateError, formatDate } = useLocale();
  const order = orderId ? getOrder(orderId) : undefined;
  const { busy, cutin, run } = useConfirmCutin();

  const initialDraft = useMemo(() => (order ? buildInspectionDraft(order) : null), [order]);
  const [draft, setDraft] = useState<InspectionDraft | null>(initialDraft);
  const [error, setError] = useState<string | null>(null);
  const commentInvalid = Boolean(draft && draft.result === '不合格' && !draft.comment.trim());
  const commentNudge = useNudgeTarget('inspection-comment', commentInvalid);
  const nudgeGroup = useNudgeGroup();

  if (!order || order.status !== '検収待ち' || !draft) {
    return (
      <div className="rounded border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-700">{t('inspect.missing')}</p>
        <Link to="/inspection" className="mt-4 inline-block text-blue-700 hover:underline">
          {t('inspect.toList')}
        </Link>
      </div>
    );
  }

  const inspectors = employees.filter(
    (e) => e.department.includes('品質') || e.department.includes('保全') || e.canApprove,
  );

  const updateLine = (lineItemId: string, patch: Partial<InspectionDraft['lineResults'][number]>) => {
    setDraft({
      ...draft,
      lineResults: draft.lineResults.map((r) => (r.lineItemId === lineItemId ? { ...r, ...patch } : r)),
    });
  };

  const submitAccept = () => {
    setError(null);
    if (draft.result === '不合格') {
      setError(t('inspect.failUseReject'));
      return;
    }
    const err = validateInspectionDraft(draft, order);
    if (err) return setError(translateError(err));
    if (busy) return;
    void run(t('loading.inspectComplete'), () => {
      upsertOrder(applyInspectionAcceptance(order, draft));
      navigate('/inspection', { state: { completionNotice: t('complete.inspect', { number: order.applicationNumber }) } });
    });
  };

  const submitReject = () => {
    setError(null);
    const rejectDraft = { ...draft, result: '不合格' as InspectionResult };
    const err = validateInspectionDraft(rejectDraft, order);
    if (err) {
      setError(translateError(err));
      if (!draft.comment.trim()) commentNudge.playNudge(false);
      return;
    }
    if (busy) return;
    void run(t('loading.inspectReject'), () => {
      upsertOrder(applyInspectionRejection(order, rejectDraft));
      navigate('/inspection', {
        state: { completionNotice: t('complete.inspectReject', { number: order.applicationNumber }) },
      });
    });
  };

  return (
    <div className="space-y-6" data-testid="inspection-detail-page">
      {cutin && <NowLoadingCutin title={cutin.title} subtitle={cutin.subtitle} />}
      <p className="text-sm text-slate-500">
        <Link to="/inspection" className="text-blue-700 hover:underline">
          {t('inspect.list')}
        </Link>{' '}
        / {order.applicationNumber}
      </p>

      {error && (
        <div className="rounded border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
          {error}
        </div>
      )}

      <section className="rounded border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-slate-900">{t('inspect.summary')}</h3>
          <StatusBadge status={order.status} />
        </div>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">{t('detail.number')}</dt>
            <dd className="font-medium text-slate-900">{order.applicationNumber}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('detail.due')}</dt>
            <dd className="font-medium text-slate-900">{formatDate(order.desiredDeliveryDate)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-slate-500">{t('inspect.col.title')}</dt>
            <dd className="font-medium text-slate-900">{order.title}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('detail.supplier')}</dt>
            <dd className="text-slate-900">{order.supplierName}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('list.col.delivery')}</dt>
            <dd className="text-slate-900">{label(order.deliveryLocation)}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h3 className="mb-2 text-base font-semibold text-slate-900">{t('inspect.linesRef')}</h3>
        <LineItemsTable items={order.lineItems} showFooter />
      </section>

      <section className="rounded border border-slate-200 bg-white p-4" data-testid="inspection-form">
        <h3 className="text-base font-semibold text-slate-900">{t('inspect.formTitle')}</h3>
        <p className="mt-1 text-sm text-slate-600">{t('inspect.formLead')}</p>

        <div className="mt-4 overflow-x-auto rounded border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-xs text-slate-700">
              <tr>
                <th className="p-2">{t('inspect.col.name')}</th>
                <th className="p-2 text-right">{t('inspect.col.ordered')}</th>
                <th className="p-2">{t('inspect.col.unit')}</th>
                <th className="p-2 text-right">{t('inspect.col.received')}</th>
                <th className="p-2 text-center">{t('inspect.col.pass')}</th>
                <th className="p-2">{t('inspect.col.note')}</th>
              </tr>
            </thead>
            <tbody>
              {order.lineItems.map((item) => {
                const row = draft.lineResults.find((r) => r.lineItemId === item.id);
                if (!row) return null;
                return (
                  <tr key={item.id} className="border-t border-slate-100">
                    <td className="p-2 font-medium text-slate-900">{item.name}</td>
                    <td className="p-2 text-right tabular-nums">{item.quantity}</td>
                    <td className="p-2">{label(item.unit)}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        max={item.quantity}
                        className="tactile-focus w-24 rounded border border-slate-300 px-2 py-1 text-right"
                        value={row.receivedQuantity}
                        data-testid={`received-qty-${item.id}`}
                        onChange={(e) => updateLine(item.id, { receivedQuantity: Number(e.target.value) })}
                      />
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={row.passed}
                        onChange={(e) => updateLine(item.id, { passed: e.target.checked })}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        className="tactile-focus min-w-[120px] rounded border border-slate-300 px-2 py-1"
                        value={row.note}
                        onChange={(e) => updateLine(item.id, { note: e.target.value })}
                        placeholder={t('inspect.notePlaceholder')}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-800">
            {t('inspect.result')}
            <select
              className="tactile-focus mt-1 w-full rounded border border-slate-300 px-3 py-2"
              value={draft.result}
              data-testid="inspection-result"
              onChange={(e) => setDraft({ ...draft, result: e.target.value as InspectionResult })}
            >
              <option value="合格">{label('合格')}</option>
              <option value="一部不良">{label('一部不良')}</option>
              <option value="不合格">{label('不合格')}</option>
            </select>
          </label>
          <label className="text-sm text-slate-800">
            {t('inspect.inspector')}
            <select
              className="tactile-focus mt-1 w-full rounded border border-slate-300 px-3 py-2"
              value={draft.inspectorEmployeeId}
              onChange={(e) => setDraft({ ...draft, inspectorEmployeeId: e.target.value })}
              data-testid="inspection-inspector"
            >
              {inspectors.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}（{emp.department}）
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-slate-800 sm:col-span-2">
            {t('inspect.comment')}
            <textarea
              rows={3}
              className={`tactile-focus mt-1 w-full rounded border border-slate-300 px-3 py-2 ${commentNudge.className}`}
              value={draft.comment}
              onChange={(e) => setDraft({ ...draft, comment: e.target.value })}
              onBlur={commentNudge.onBlur}
              placeholder={t('inspect.commentPlaceholder')}
              data-testid="inspection-comment"
              {...commentNudge.attrs}
            />
            <NudgeHint show={commentNudge.hinted && commentInvalid}>{t('nudge.required')}</NudgeHint>
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            data-testid="inspection-complete"
            onClick={submitAccept}
            disabled={busy}
            aria-busy={busy}
            className="tactile-press rounded border border-emerald-700 bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-70"
          >
            {t('inspect.complete')}
          </button>
          <button
            type="button"
            data-testid="inspection-reject"
            onClick={submitReject}
            onMouseEnter={() => nudgeGroup?.triggerPlanB()}
            onFocus={() => nudgeGroup?.triggerPlanB()}
            disabled={busy}
            aria-busy={busy}
            className="tactile-press rounded border border-rose-700 bg-white px-4 py-2 text-sm font-medium text-rose-800 hover:bg-rose-50 disabled:opacity-70"
          >
            {t('inspect.reject')}
          </button>
          <Link to="/inspection" className="tactile-press rounded border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
            {t('detail.back')}
          </Link>
          <NudgeSummaryHint count={nudgeGroup?.hintCount ?? 0} />
        </div>
      </section>
    </div>
  );
}
