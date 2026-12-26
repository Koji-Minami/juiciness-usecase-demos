import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApprovalTimeline } from '../components/orders/ApprovalTimeline';
import { AttachmentList } from '../components/orders/AttachmentList';
import { LineItemsTable } from '../components/orders/LineItemsTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useOrders } from '../context/OrderContext';
import { useLocale } from '../i18n/LocaleProvider';
import type { PurchaseOrder } from '../types/order';
import {
  employeeName,
  getCurrentApprovalStep,
  isApprovalComplete,
  orderStatusFromSteps,
  simulateApprove,
  simulateReject,
} from '../utils/approvalRoute';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getOrder, upsertOrder } = useOrders();
  const { t, label, displayText, formatDate, formatDateTime } = useLocale();
  const order = id ? getOrder(id) : undefined;

  const [approveComment, setApproveComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  if (!order) {
    return <PageNotFound />;
  }

  const currentStep = getCurrentApprovalStep(order.approvalSteps);
  const canSimulate = order.status === '承認待ち' && currentStep;
  const canEdit = order.status === '下書き' || order.status === '差し戻し';

  const handleApprove = () => {
    const steps = simulateApprove(order.approvalSteps, approveComment);
    const status = orderStatusFromSteps(steps, '承認待ち');
    upsertOrder({
      ...order,
      approvalSteps: steps,
      status: isApprovalComplete(steps) ? '検収待ち' : status,
      updatedAt: new Date().toISOString(),
    });
    setApproveComment('');
  };

  const handleReject = () => {
    const reason = rejectReason.trim();
    if (!reason) {
      window.alert(t('detail.rejectAlert'));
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
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <DetailHeader order={order} />
        <StatusBadge status={order.status} />
      </div>

      {order.status === '差し戻し' && order.rejectionReason && (
        <div className="rounded border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900" data-testid="rejection-banner">
          <p className="font-semibold">{t('detail.rejectReason')}</p>
          <p className="mt-1">{displayText(order.rejectionReason)}</p>
        </div>
      )}

      {order.status === '検収待ち' && (
        <div className="rounded border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950" data-testid="inspection-pending-banner">
          <p className="font-semibold">{t('detail.inspectPending')}</p>
          <p className="mt-1">{t('detail.inspectLead')}</p>
          <Link
            to={`/inspection/${order.id}`}
            className="mt-2 inline-flex rounded border border-sky-700 bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
          >
            {t('detail.openInspection')}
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
            {order.status === '下書き' ? t('detail.resume') : t('detail.resubmit')}
          </Link>
        </div>
      )}

      <section className="rounded border border-slate-200 bg-white p-4">
        <h3 className="text-base font-semibold text-slate-900">{t('detail.basic')}</h3>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <DetailField label={t('detail.orderType')} value={label(order.orderType)} />
          <DetailField label={t('detail.mfg')} value={order.manufacturingOrderCode} />
          <DetailField label={t('detail.supplier')} value={order.supplierName} />
          <DetailField label={t('detail.delivery')} value={label(order.deliveryLocation)} />
          <DetailField label={t('detail.due')} value={formatDate(order.desiredDeliveryDate)} />
          <DetailField label={t('detail.number')} value={order.applicationNumber} />
          {order.backgroundNote && (
            <div className="sm:col-span-2">
              <dt className="text-slate-500">{t('detail.note')}</dt>
              <dd className="mt-0.5 text-slate-900">{order.backgroundNote}</dd>
            </div>
          )}
        </dl>
      </section>

      <section>
        <h3 className="mb-2 text-base font-semibold text-slate-900">{t('detail.lines')}</h3>
        <LineItemsTable items={order.lineItems} showFooter />
      </section>

      <section>
        <h3 className="mb-2 text-base font-semibold text-slate-900">{t('detail.attachments')}</h3>
        <AttachmentList attachments={order.attachments} />
      </section>

      <section>
        <h3 className="mb-3 text-base font-semibold text-slate-900">{t('detail.timeline')}</h3>
        <ApprovalTimeline steps={order.approvalSteps} />
      </section>

      {order.inspection && (
        <section className="rounded border border-slate-200 bg-white p-4" data-testid="inspection-record">
          <h3 className="text-base font-semibold text-slate-900">{t('detail.inspectRecord')}</h3>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <DetailField label={t('detail.inspectResult')} value={label(order.inspection.result)} />
            <DetailField label={t('detail.inspectAt')} value={formatDateTime(order.inspection.inspectedAt)} />
            <DetailField label={t('detail.inspector')} value={employeeName(order.inspection.inspectorEmployeeId)} />
            {order.inspection.comment && (
              <div className="sm:col-span-2">
                <dt className="text-slate-500">{t('detail.comment')}</dt>
                <dd className="text-slate-900">{displayText(order.inspection.comment)}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {canSimulate && currentStep && (
        <section className="rounded border-2 border-dashed border-amber-400 bg-amber-50/50 p-4" data-testid="approver-simulation">
          <h3 className="text-base font-semibold text-amber-950">{t('detail.simTitle')}</h3>
          <p className="mt-1 text-sm text-amber-900">
            {t('detail.currentApprover')} {label(currentStep.role)} — {employeeName(currentStep.approverEmployeeId)}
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

      <BackButton onBack={() => navigate('/')} />
    </div>
  );
}

function DetailHeader({ order }: { order: PurchaseOrder }) {
  const { t } = useLocale();
  return (
    <div>
      <p className="text-sm text-slate-500">
        <Link to="/" className="text-blue-700 hover:underline">
          {t('detail.list')}
        </Link>{' '}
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
  const { t } = useLocale();
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-800">{t('detail.approveComment')}</label>
        <textarea
          value={approveComment}
          onChange={(e) => onApproveComment(e.target.value)}
          rows={3}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          placeholder={t('detail.approvePlaceholder')}
        />
        <button
          type="button"
          data-testid="simulate-approve"
          onClick={onApprove}
          className="rounded border border-emerald-700 bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          {t('detail.approve')}
        </button>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-800">{t('detail.rejectRequired')}</label>
        <textarea
          value={rejectReason}
          onChange={(e) => onRejectReason(e.target.value)}
          rows={3}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          placeholder={t('detail.rejectPlaceholder')}
        />
        <button
          type="button"
          data-testid="simulate-reject"
          onClick={onReject}
          className="rounded border border-rose-700 bg-white px-4 py-2 text-sm font-medium text-rose-800 hover:bg-rose-50"
        >
          {t('detail.reject')}
        </button>
      </div>
    </div>
  );
}

function PageNotFound() {
  const { t } = useLocale();
  return (
    <div className="rounded border border-slate-200 bg-white p-8 text-center">
      <p className="text-slate-700">{t('detail.notFound')}</p>
      <Link to="/" className="mt-4 inline-block text-blue-700 hover:underline">
        {t('detail.toList')}
      </Link>
    </div>
  );
}

function BackButton({ onBack }: { onBack: () => void }) {
  const { t } = useLocale();
  return (
    <button
      type="button"
      onClick={onBack}
      className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
    >
      {t('detail.back')}
    </button>
  );
}
