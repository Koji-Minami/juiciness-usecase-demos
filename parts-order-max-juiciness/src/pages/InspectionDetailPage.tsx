import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { burstCelebration, burstMinorCelebration } from '../lib/ui/confetti';
import { JuicyButton } from '../lib/ui/JuicyButton';
import { useJuicinessLab } from '../lib/ui/lab/juicinessLabContext';
import { WAIT_MS } from '../lib/ui/lab/types';
import { specimenAttr } from '../lib/ui/Specimen';
import { ambiguousAlertClass, useSelectThenNavigate } from '../lib/ui/selectThenNavigate';
import { LineItemsTable } from '../components/orders/LineItemsTable';
import { JuicyStatusHero } from '../components/ui/JuicyStatusHero';
import { useOrders } from '../context/OrderContext';
import { employees } from '../data/employees';
import type { InspectionResult } from '../types/order';
import {
  applyInspectionAcceptance,
  applyInspectionRejection,
  buildInspectionDraft,
  validateInspectionDraft,
  type InspectionDraft,
} from '../utils/inspection';
import { formatDate } from '../utils/totals';

export function InspectionDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrder, upsertOrder } = useOrders();
  const lab = useJuicinessLab();
  const { goBack } = useSelectThenNavigate();
  const order = orderId ? getOrder(orderId) : undefined;

  const initialDraft = useMemo(() => (order ? buildInspectionDraft(order) : null), [order]);
  const [draft, setDraft] = useState<InspectionDraft | null>(initialDraft);
  const [error, setError] = useState<string | null>(null);

  if (!order || order.status !== '検収待ち' || !draft) {
    return (
      <div className="rounded border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-700">検収対象の発注が見つからないか、すでに検収済みです。</p>
        <Link to="/inspection" className="mt-4 inline-block text-blue-700 hover:underline">
          検収一覧へ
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
      setError('不合格の場合は「検収差戻し」を使用してください。');
      return;
    }
    const err = validateInspectionDraft(draft, order);
    if (err) return setError(err);
    void lab.theatricalWait(WAIT_MS.action).then(() => {
      upsertOrder(applyInspectionAcceptance(order, draft));
      burstCelebration('inspection');
      navigate('/inspection');
    });
  };

  const submitReject = () => {
    setError(null);
    const rejectDraft = { ...draft, result: '不合格' as InspectionResult };
    const err = validateInspectionDraft(rejectDraft, order);
    if (err) return setError(err);
    void lab.askCelebrationConfirm('検収を差し戻しますか？🎉', '不合格として差し戻します。おめでとうございます、実行しますか？').then((ok) => {
      if (!ok) return;
      void lab.theatricalWait(WAIT_MS.action).then(() => {
        upsertOrder(applyInspectionRejection(order, rejectDraft));
        lab.showToast('warning', '検収を差し戻しました');
        navigate('/inspection');
      });
    });
  };

  return (
    <div className="space-y-6" data-testid="inspection-detail-page">
      <p className="text-sm text-slate-500">
        <Link to="/inspection" className="text-blue-700 hover:underline">
          検収一覧
        </Link>{' '}
        / {order.applicationNumber}
      </p>

      {error && (
        <div className={ambiguousAlertClass()} role="alert">
          {error}
        </div>
      )}

      <section className="rounded border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">発注サマリ</h3>
          <JuicyStatusHero order={order} />
        </div>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">申請番号</dt>
            <dd className="font-medium text-slate-900">{order.applicationNumber}</dd>
          </div>
          <div>
            <dt className="text-slate-500">希望納期</dt>
            <dd className="font-medium text-slate-900">{formatDate(order.desiredDeliveryDate)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-slate-500">件名</dt>
            <dd className="font-medium text-slate-900">{order.title}</dd>
          </div>
          <div>
            <dt className="text-slate-500">仕入先</dt>
            <dd className="text-slate-900">{order.supplierName}</dd>
          </div>
          <div>
            <dt className="text-slate-500">納品先</dt>
            <dd className="text-slate-900">{order.deliveryLocation}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h3 className="mb-2 text-base font-semibold text-slate-900">発注明細（参照）</h3>
        <LineItemsTable items={order.lineItems} showFooter />
      </section>

      <section className="rounded border border-slate-200 bg-white p-4" data-testid="inspection-form">
        <h3 className="text-base font-semibold text-slate-900">受入検収入力</h3>
        <p className="mt-1 text-sm text-slate-600">納品物の数量・状態を確認し、検収結果を記録してください。</p>

        <div className="mt-4 overflow-x-auto rounded border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-xs text-slate-700">
              <tr>
                <th className="p-2">品名</th>
                <th className="p-2 text-right">発注数量</th>
                <th className="p-2">単位</th>
                <th className="p-2 text-right">受入数量</th>
                <th className="p-2 text-center">合格</th>
                <th className="p-2">備考</th>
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
                    <td className="p-2">{item.unit}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        max={item.quantity}
                        className="w-24 rounded border border-slate-300 px-2 py-1 text-right"
                        value={row.receivedQuantity}
                        data-testid={`received-qty-${item.id}`}
                        onChange={(e) => updateLine(item.id, { receivedQuantity: Number(e.target.value) })}
                      />
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={row.passed}
                        onChange={(e) => {
                          updateLine(item.id, { passed: e.target.checked });
                          if (e.target.checked) burstMinorCelebration();
                        }}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        className="min-w-[120px] rounded border border-slate-300 px-2 py-1"
                        value={row.note}
                        onChange={(e) => updateLine(item.id, { note: e.target.value })}
                        placeholder="不良内容など"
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
            検収結果
            <select
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              value={draft.result}
              data-testid="inspection-result"
              onChange={(e) => setDraft({ ...draft, result: e.target.value as InspectionResult })}
            >
              <option value="合格">合格</option>
              <option value="一部不良">一部不良</option>
              <option value="不合格">不合格</option>
            </select>
          </label>
          <label className="text-sm text-slate-800">
            検収担当者
            <select
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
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
            検収コメント
            <textarea
              rows={3}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              value={draft.comment}
              onChange={(e) => setDraft({ ...draft, comment: e.target.value })}
              placeholder="検収時の所見、不良内容など"
              data-testid="inspection-comment"
            />
          </label>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-4"
        >
          <JuicyButton variant="success" data-testid="inspection-complete" onClick={submitAccept}>
            検収を確定する（発注完了）
          </JuicyButton>
          <JuicyButton variant="danger" data-testid="inspection-reject" onClick={submitReject}>
            検収差戻し（差し戻しへ）
          </JuicyButton>
          <JuicyButton
            variant="secondary"
            onClick={() => goBack('/inspection')}
            {...specimenAttr('重みの均一化', '全ボタン同一ホバー', '検収確定も差戻しも同じ跳ね方をする')}
          >
            一覧に戻る
          </JuicyButton>
        </motion.div>
      </section>
    </div>
  );
}