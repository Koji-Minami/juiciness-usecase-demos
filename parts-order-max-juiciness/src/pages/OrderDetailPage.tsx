import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { burstCelebration } from '../lib/ui/confetti';
import { JuicyButton } from '../lib/ui/JuicyButton';
import { useJuicinessLab } from '../lib/ui/lab/juicinessLabContext';
import { ambiguousAlertClass, useSelectThenNavigate } from '../lib/ui/selectThenNavigate';
import { specimenAttr } from '../lib/ui/Specimen';
import { ApprovalTimeline } from '../components/orders/ApprovalTimeline';
import { AttachmentList } from '../components/orders/AttachmentList';
import { LineItemsTable } from '../components/orders/LineItemsTable';
import { JuicyStatusHero } from '../components/ui/JuicyStatusHero';
import { useOrders } from '../context/OrderContext';
import type { PurchaseOrder } from '../types/order';
import {
  employeeName,
  getCurrentApprovalStep,
  isApprovalComplete,
  orderStatusFromSteps,
  simulateApprove,
  simulateReject,
} from '../utils/approvalRoute';
import { formatDate, formatDateTime } from '../utils/totals';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { orders, getOrder, upsertOrder } = useOrders();
  const { goBack } = useSelectThenNavigate();
  const lab = useJuicinessLab();
  const order = id ? getOrder(id) : undefined;

  const [approveComment, setApproveComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showSubmitBanner, setShowSubmitBanner] = useState(false);

  useEffect(() => {
    const state = location.state as { justSubmitted?: boolean } | null;
    if (state?.justSubmitted) {
      setShowSubmitBanner(true);
      burstCelebration('submit');
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!id) return;
    const current = orders.find((item) => item.id === id);
    if (!current || !isApprovalComplete(current.approvalSteps)) return;
    const timer = window.setTimeout(() => burstCelebration('approval'), 520);
    return () => window.clearTimeout(timer);
  }, [id]);

  if (!order) {
    return <PageNotFound />;
  }

  const currentStep = getCurrentApprovalStep(order.approvalSteps);
  const canSimulate = order.status === '承認待ち' && currentStep;
  const canEdit = order.status === '下書き' || order.status === '差し戻し';

  const handleApprove = () => {
    const steps = simulateApprove(order.approvalSteps, approveComment);
    const status = orderStatusFromSteps(steps, '承認待ち');
    const complete = isApprovalComplete(steps);
    upsertOrder({
      ...order,
      approvalSteps: steps,
      status: complete ? '検収待ち' : status,
      updatedAt: new Date().toISOString(),
    });
    if (complete) {
      burstCelebration('approval');
    }
    lab.showToast('success', '承認しました');
    setApproveComment('');
  };

  const handleReject = () => {
    const reason = rejectReason.trim();
    if (!reason) {
      window.alert('差し戻し理由を入力してください。');
      return;
    }
    const steps = simulateReject(order.approvalSteps, reason);
    upsertOrder({
      ...order,
      approvalSteps: steps,
      status: '差し戻し',
      rejectionReason: reason,
      updatedAt: new Date().toISOString(),
    });
    lab.showToast('warning', '差し戻しました');
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      <FlowIn>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <DetailHeader order={order} />
          <JuicyStatusHero order={order} />
        </div>
      </FlowIn>

      {showSubmitBanner && order.status === '承認待ち' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-50 to-blue-50 px-4 py-3 text-sm font-medium text-emerald-950 shadow-md"
          role="status"
        >
          申請を送信しました。承認フローが開始されています。
        </motion.div>
      )}

      {order.status === '差し戻し' && order.rejectionReason && (
        <div className={ambiguousAlertClass()} data-testid="rejection-banner" {...specimenAttr('意味の曖昧化', '警告も同じ赤shake', '差し戻し警告が未入力エラーと同じ見た目で震える')}>
          <p className="font-semibold">差し戻し理由</p>
          <p className="mt-1">{order.rejectionReason}</p>
        </div>
      )}

      {order.status === '検収待ち' && (
        <div className="rounded border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950" data-testid="inspection-pending-banner">
          <p className="font-semibold">検収待ち</p>
          <p className="mt-1">承認・発注手続きが完了しました。納品物の受入検収を実施してください。</p>
          <Link
            to={`/inspection/${order.id}`}
            className="mt-2 inline-flex rounded border border-sky-700 bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
          >
            検収画面を開く
          </Link>
        </div>
      )}

      {canEdit && (
        <div>
          <Link
            to={`/orders/${order.id}/edit`}
            className="inline-flex rounded border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            data-testid="edit-resubmit-button"
          >
            {order.status === '下書き' ? '入力を再開' : '編集して再申請'}
          </Link>
        </div>
      )}

      <section className="rounded border border-slate-200 bg-white p-4">
        <h3 className="text-base font-semibold text-slate-900">基本情報</h3>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <DetailField label="発注種別" value={order.orderType} />
          <DetailField label="製造指図番号" value={order.manufacturingOrderCode} />
          <DetailField label="仕入先" value={order.supplierName} />
          <DetailField label="納品先工場・ライン" value={order.deliveryLocation} />
          <DetailField label="希望納期" value={formatDate(order.desiredDeliveryDate)} />
          <DetailField label="申請番号" value={order.applicationNumber} />
          {order.backgroundNote && (
            <div className="sm:col-span-2">
              <dt className="text-slate-500">発注背景・備考</dt>
              <dd className="mt-0.5 text-slate-900">{order.backgroundNote}</dd>
            </div>
          )}
        </dl>
      </section>

      <section>
        <h3 className="mb-2 text-base font-semibold text-slate-900">部品明細</h3>
        <LineItemsTable items={order.lineItems} showFooter />
      </section>

      <section>
        <h3 className="mb-2 text-base font-semibold text-slate-900">添付資料</h3>
        <AttachmentList attachments={order.attachments} />
      </section>

      <section>
        <h3 className="mb-3 text-base font-semibold text-slate-900">承認タイムライン</h3>
        <ApprovalTimeline
          key={order.approvalSteps.map((step) => `${step.id}:${step.status}`).join('|')}
          steps={order.approvalSteps}
        />
      </section>

      {order.inspection && (
        <section className="rounded border border-slate-200 bg-white p-4" data-testid="inspection-record">
          <h3 className="text-base font-semibold text-slate-900">検収記録</h3>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <DetailField label="検収結果" value={order.inspection.result} />
            <DetailField label="検収日時" value={formatDateTime(order.inspection.inspectedAt)} />
            <DetailField label="検収担当" value={employeeName(order.inspection.inspectorEmployeeId)} />
            {order.inspection.comment && (
              <div className="sm:col-span-2">
                <dt className="text-slate-500">コメント</dt>
                <dd className="text-slate-900">{order.inspection.comment}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {canSimulate && currentStep && (
        <section
          className="juicy-approval-active rounded-xl border-2 border-dashed border-amber-400 bg-gradient-to-br from-amber-50/90 to-orange-50/40 p-4 shadow-inner"
          data-testid="approver-simulation"
        >
          <h3 className="text-base font-semibold text-amber-950">承認者シミュレーション（デモ）</h3>
          <p className="mt-1 text-sm text-amber-900">
            現在の承認者: {currentStep.role} — {employeeName(currentStep.approverEmployeeId)}
          </p>
          <ApprovalSimulationForm
            approveComment={approveComment}
            rejectReason={rejectReason}
            onApproveComment={setApproveComment}
            onRejectReason={setRejectReason}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        </section>
      )}

      <BackButton onBack={() => goBack('/')} />
    </div>
  );
}

function DetailHeader({ order }: { order: PurchaseOrder }) {
  const { goBack } = useSelectThenNavigate();
  return (
    <div>
      <p className="text-sm text-slate-500">
        <button type="button" className="text-blue-700 hover:underline" onClick={() => goBack('/')}>
          一覧
        </button>{' '}
        / {order.applicationNumber}
      </p>
      <h2 className="mt-1 text-xl font-semibold text-slate-900">{order.title}</h2>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function ApprovalSimulationForm({
  approveComment,
  rejectReason,
  onApproveComment,
  onRejectReason,
  onApprove,
  onReject,
}: {
  approveComment: string;
  rejectReason: string;
  onApproveComment: (v: string) => void;
  onRejectReason: (v: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-800">承認コメント（任意）</label>
        <textarea
          value={approveComment}
          onChange={(e) => onApproveComment(e.target.value)}
          rows={3}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          placeholder="承認時のコメント"
        />
        <JuicyButton variant="success" data-testid="simulate-approve" onClick={onApprove}>
          承認する
        </JuicyButton>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-800">差し戻し理由（必須）</label>
        <textarea
          value={rejectReason}
          onChange={(e) => onRejectReason(e.target.value)}
          rows={3}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          placeholder="差し戻しの理由を入力"
        />
        <JuicyButton variant="danger" data-testid="simulate-reject" onClick={onReject}>
          差し戻す
        </JuicyButton>
      </div>
    </div>
  );
}

function PageNotFound() {
  return (
    <div className="rounded border border-slate-200 bg-white p-8 text-center">
      <p className="text-slate-700">指定された発注が見つかりません。</p>
      <Link to="/" className="mt-4 inline-block text-blue-700 hover:underline">
        一覧へ
      </Link>
    </div>
  );
}

function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <JuicyButton
      variant="secondary"
      className="px-3 py-2"
      onClick={onBack}
      {...specimenAttr('待ち時間', '戻る遷移の演出待ち', '一覧へ戻る前に860msの演出ロックが入る')}
    >
      一覧に戻る
    </JuicyButton>
  );
}

function FlowIn({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
      {children}
    </motion.div>
  );
}
