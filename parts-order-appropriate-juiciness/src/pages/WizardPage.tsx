import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { WizardProgress } from '../components/wizard/WizardProgress';
import { ApprovalTimeline } from '../components/orders/ApprovalTimeline';
import { LineItemsTable } from '../components/orders/LineItemsTable';
import { AttachmentList } from '../components/orders/AttachmentList';
import { NowLoadingCutin } from '../components/ui/NowLoadingCutin';
import { useOrders } from '../context/OrderContext';
import { defaultApplicant, employees } from '../data/employees';
import { partsMaster } from '../data/partsMaster';
import { suppliers } from '../data/suppliers';
import { useLocale } from '../i18n/LocaleProvider';
import { stepTransition } from '../lib/ui/motionTokens';
import { NudgeGroup, NudgeHint, NudgeSummaryHint, useNudgeGroup, useNudgeTarget } from '../lib/ui/nudge';
import { useConfirmCutin } from '../lib/ui/useConfirmCutin';
import type { ApprovalRole, Attachment, AttachmentCategory, LineItem, OrderDraft, OrderType, PurchaseOrder } from '../types/order';
import {
  activatePendingApproval,
  addApprovalStep,
  buildAutoApprovalSteps,
  employeeName,
  reorderStep,
  removeApprovalStep,
} from '../utils/approvalRoute';
import { createSampleAttachment } from '../utils/samplePdf';
import { draftTotals, validateStep1, validateStep2, validateStep3, validateStep4 } from '../utils/wizardValidation';
import { emptyLineItem, generateApplicationNumber } from '../utils/storage';

const DELIVERY_OPTIONS = [
  '第1工場 組立ラインA',
  '第2工場 加工ラインB',
  '第2工場 包装ラインC',
  '第1工場 保全課 倉庫',
  '第1工場 精密加工セル',
  '開発試作工場',
];

function orderToDraft(order: PurchaseOrder): OrderDraft {
  return {
    orderType: order.orderType,
    title: order.title,
    manufacturingOrderCode: order.manufacturingOrderCode,
    supplierId: order.supplierId,
    supplierName: order.supplierName,
    supplierIsFreeInput: order.supplierIsFreeInput,
    deliveryLocation: order.deliveryLocation,
    desiredDeliveryDate: order.desiredDeliveryDate,
    backgroundNote: order.backgroundNote,
    lineItems: order.lineItems.map((l) => ({ ...l, id: l.id || crypto.randomUUID() })),
    attachments: [...order.attachments],
    approvalSteps: order.approvalSteps.length ? order.approvalSteps.map((s) => ({ ...s })) : [],
    ccEmployeeIds: [...order.ccEmployeeIds],
  };
}

function emptyDraft(): OrderDraft {
  return {
    orderType: '量産部品',
    title: '',
    manufacturingOrderCode: '',
    supplierId: suppliers[0].id,
    supplierName: suppliers[0].name,
    supplierIsFreeInput: false,
    deliveryLocation: DELIVERY_OPTIONS[0],
    desiredDeliveryDate: '',
    backgroundNote: '',
    lineItems: [emptyLineItem()],
    attachments: [],
    approvalSteps: [],
    ccEmployeeIds: [],
  };
}

export function WizardPage() {
  return (
    <NudgeGroup>
      <WizardPageInner />
    </NudgeGroup>
  );
}

function WizardPageInner() {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId?: string }>();
  const { orders, getOrder, upsertOrder } = useOrders();
  const { t, translateError, displayText } = useLocale();
  const editingOrder = orderId ? getOrder(orderId) : undefined;
  const isEdit = Boolean(editingOrder);
  const { busy, cutin, run } = useConfirmCutin();
  const nudgeGroup = useNudgeGroup();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<OrderDraft>(() => (editingOrder ? orderToDraft(editingOrder) : emptyDraft()));
  const initializedRoute = useRef(false);

  const totals = useMemo(() => draftTotals(draft), [draft]);

  useEffect(() => {
    if (step === 4 && draft.approvalSteps.length === 0 && !initializedRoute.current) {
      setDraft((d) => ({ ...d, approvalSteps: buildAutoApprovalSteps(totals.totalInclTax, defaultApplicant.id) }));
      initializedRoute.current = true;
    }
  }, [step, draft.approvalSteps.length, totals.totalInclTax]);

  const goNext = () => {
    setError(null);
    if (step === 1) {
      const err = validateStep1(draft);
      if (err) return setError(translateError(err));
    }
    if (step === 2) {
      const err = validateStep2(draft.lineItems);
      if (err) return setError(translateError(err));
    }
    if (step === 3) {
      const err = validateStep3(draft.attachments, totals.subtotalExTax);
      if (err) return setError(translateError(err));
    }
    if (step === 4) {
      const err = validateStep4(draft.approvalSteps);
      if (err) return setError(translateError(err));
    }
    setDirection(1);
    setStep((s) => Math.min(5, s + 1));
  };

  const persistOrder = (asDraft: boolean) => {
    const now = new Date().toISOString();
    let steps = draft.approvalSteps;
    if (!asDraft) {
      if (steps.length === 0) steps = buildAutoApprovalSteps(totals.totalInclTax, defaultApplicant.id);
      steps = activatePendingApproval(steps.map((s) => ({ ...s, status: s.role === '起票' ? '完了' : '未着手' })));
      const kihan = steps.find((s) => s.role === '起票');
      if (kihan) {
        kihan.status = '完了';
        kihan.actedAt = now;
        kihan.approverEmployeeId = defaultApplicant.id;
      }
    }

    const base: PurchaseOrder = editingOrder
      ? { ...editingOrder }
      : {
          id: crypto.randomUUID(),
          applicationNumber: generateApplicationNumber(orders),
          status: '下書き',
          createdAt: now,
          updatedAt: now,
          orderType: draft.orderType,
          title: draft.title,
          manufacturingOrderCode: draft.manufacturingOrderCode,
          supplierId: draft.supplierId,
          supplierName: draft.supplierName,
          supplierIsFreeInput: draft.supplierIsFreeInput,
          deliveryLocation: draft.deliveryLocation,
          desiredDeliveryDate: draft.desiredDeliveryDate,
          backgroundNote: draft.backgroundNote,
          lineItems: draft.lineItems,
          attachments: draft.attachments,
          approvalSteps: steps,
          ccEmployeeIds: draft.ccEmployeeIds,
        };

    const saved: PurchaseOrder = {
      ...base,
      ...draft,
      approvalSteps: asDraft ? draft.approvalSteps : steps,
      status: asDraft ? '下書き' : '承認待ち',
      rejectionReason: asDraft ? base.rejectionReason : undefined,
      updatedAt: now,
    };

    upsertOrder(saved);
    navigate(`/orders/${saved.id}`, {
      state: {
        completionNotice: asDraft ? t('complete.draft') : t('complete.submit', { number: saved.applicationNumber }),
      },
    });
  };

  const saveOrder = (asDraft: boolean) => {
    setError(null);
    if (!asDraft) {
      const submitErrors = [
        validateStep1(draft),
        validateStep2(draft.lineItems),
        validateStep3(draft.attachments, totals.subtotalExTax),
        validateStep4(draft.approvalSteps.length ? draft.approvalSteps : buildAutoApprovalSteps(totals.totalInclTax, defaultApplicant.id)),
      ].filter(Boolean);
      if (submitErrors[0]) return setError(translateError(submitErrors[0] as string));
    }
    const err1 = validateStep1(draft);
    if (err1 && !asDraft) return setError(translateError(err1));
    if (asDraft) {
      persistOrder(true);
      return;
    }
    if (busy) return;
    const previewNumber = editingOrder?.applicationNumber ?? generateApplicationNumber(orders);
    void run(t('loading.submit'), () => persistOrder(false), t('loading.submitSub', { number: previewNumber }));
  };

  return (
    <div className="space-y-6" data-testid="wizard-page">
      {cutin && <NowLoadingCutin title={cutin.title} subtitle={cutin.subtitle} />}
      <div>
        <h2 className="text-xl font-semibold text-slate-900">{isEdit ? t('wizard.editTitle') : t('wizard.newTitle')}</h2>
        <p className="mt-1 text-sm text-slate-600">{t('wizard.lead')}</p>
      </div>

      {editingOrder?.status === '差し戻し' && editingOrder.rejectionReason && (
        <div className="rounded border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <p className="font-semibold">{t('wizard.rejectHint')}</p>
          <p className="mt-1">{displayText(editingOrder.rejectionReason)}</p>
        </div>
      )}

      <WizardProgress current={step} />

      {error && (
        <div className="rounded border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
          {error}
        </div>
      )}

      <motion.div
        key={step}
        initial={{ opacity: 0, x: direction >= 0 ? 8 : -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={stepTransition}
      >
        {step === 1 && <Step1 draft={draft} setDraft={setDraft} />}
        {step === 2 && <Step2 draft={draft} setDraft={setDraft} subtotalExTax={totals.subtotalExTax} />}
        {step === 3 && <Step3 draft={draft} setDraft={setDraft} subtotalExTax={totals.subtotalExTax} />}
        {step === 4 && <Step4 draft={draft} setDraft={setDraft} totalInclTax={totals.totalInclTax} />}
        {step === 5 && <Step5 draft={draft} setStep={setStep} totals={totals} />}
      </motion.div>

      <WizardNav
        step={step}
        setStep={(n) => {
          setDirection(-1);
          setStep(n);
        }}
        setError={setError}
        saveOrder={saveOrder}
        onNext={goNext}
        busy={busy}
        hintCount={nudgeGroup?.hintCount ?? 0}
        onPlanB={() => nudgeGroup?.triggerPlanB()}
      />
    </div>
  );
}

function WizardNav({
  step,
  setStep,
  setError,
  saveOrder,
  onNext,
  busy,
  hintCount,
  onPlanB,
}: {
  step: number;
  setStep: (n: number | ((s: number) => number)) => void;
  setError: (e: string | null) => void;
  saveOrder: (asDraft: boolean) => void;
  onNext: () => void;
  busy: boolean;
  hintCount: number;
  onPlanB: () => void;
}) {
  const { t } = useLocale();
  return (
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <div className="flex gap-2">
          {step > 1 && (
            <button
              type="button"
              data-nudge-skip="true"
              onClick={() => {
                setError(null);
                setStep((s) => s - 1);
              }}
              className="tactile-press rounded border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 hover:bg-slate-50"
            >
              {t('wizard.back')}
            </button>
          )}
          <Link to="/" data-nudge-skip="true" className="tactile-press rounded border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
            {t('wizard.cancel')}
          </Link>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="save-draft"
              data-nudge-skip="true"
              onClick={() => saveOrder(true)}
              className="tactile-press rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              {t('wizard.saveDraft')}
            </button>
            {step < 5 ? (
              <button
                type="button"
                data-testid="wizard-next"
                onClick={onNext}
                onMouseEnter={onPlanB}
                onFocus={onPlanB}
                className="tactile-press rounded border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                {t('wizard.next')}
              </button>
            ) : (
              <button
                type="button"
                data-testid="submit-order"
                onClick={() => saveOrder(false)}
                onMouseEnter={onPlanB}
                onFocus={onPlanB}
                disabled={busy}
                aria-busy={busy}
                className="tactile-press rounded border border-blue-700 bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-70"
              >
                {t('wizard.submit')}
              </button>
            )}
          </div>
          <NudgeSummaryHint count={hintCount} />
        </div>
      </div>
  );
}

function fieldClass() {
  return 'tactile-focus mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900';
}

function Step1({ draft, setDraft }: { draft: OrderDraft; setDraft: (d: OrderDraft) => void }) {
  const { t, label } = useLocale();
  const titleNudge = useNudgeTarget('field-title', !draft.title.trim());
  const mfgNudge = useNudgeTarget('field-mfg-code', !draft.manufacturingOrderCode.trim());
  const supplierNudge = useNudgeTarget('field-supplier-free', draft.supplierIsFreeInput && !draft.supplierName.trim());
  const dueNudge = useNudgeTarget('field-delivery-date', !draft.desiredDeliveryDate);
  return (
    <section className="rounded border border-slate-200 bg-white p-4" data-testid="wizard-step-1">
      <h3 className="font-semibold text-slate-900">{t('wizard.step1Title')}</h3>
      <InputGrid>
        <label className="text-sm">
          {t('wizard.orderType')}
          <select
            className={fieldClass()}
            value={draft.orderType}
            onChange={(e) => setDraft({ ...draft, orderType: e.target.value as OrderType })}
          >
            <option value="量産部品">{label('量産部品')}</option>
            <option value="試作部品">{label('試作部品')}</option>
            <option value="保全・予備品">{label('保全・予備品')}</option>
          </select>
        </label>
        <label className="text-sm sm:col-span-2">
          {t('wizard.title')} <span className="text-rose-600">*</span>
          <input
            className={`${fieldClass()} ${titleNudge.className}`}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            onBlur={titleNudge.onBlur}
            placeholder={t('wizard.titlePlaceholder')}
            data-testid="field-title"
            {...titleNudge.attrs}
          />
          <NudgeHint show={titleNudge.hinted && !draft.title.trim()}>{t('nudge.required')}</NudgeHint>
        </label>
        <label className="text-sm">
          {t('wizard.mfg')} <span className="text-rose-600">*</span>
          <input
            className={`${fieldClass()} ${mfgNudge.className}`}
            value={draft.manufacturingOrderCode}
            onChange={(e) => setDraft({ ...draft, manufacturingOrderCode: e.target.value })}
            onBlur={mfgNudge.onBlur}
            placeholder="MFG-2026-0842"
            data-testid="field-mfg-code"
            {...mfgNudge.attrs}
          />
          <NudgeHint show={mfgNudge.hinted && !draft.manufacturingOrderCode.trim()}>{t('nudge.required')}</NudgeHint>
        </label>
        <label className="text-sm">
          <span className="flex items-center gap-2">
            {t('wizard.supplier')} <span className="text-rose-600">*</span>
            <button
              type="button"
              className="text-xs text-blue-700 underline"
              onClick={() => setDraft({ ...draft, supplierIsFreeInput: !draft.supplierIsFreeInput })}
            >
              {draft.supplierIsFreeInput ? t('wizard.pickMaster') : t('wizard.freeInput')}
            </button>
          </span>
          {draft.supplierIsFreeInput ? (
            <>
              <input
                className={`${fieldClass()} ${supplierNudge.className}`}
                value={draft.supplierName}
                onChange={(e) => setDraft({ ...draft, supplierName: e.target.value, supplierId: '' })}
                onBlur={supplierNudge.onBlur}
                placeholder={t('wizard.supplierPlaceholder')}
                data-testid="field-supplier-free"
                {...supplierNudge.attrs}
              />
              <NudgeHint show={supplierNudge.hinted && !draft.supplierName.trim()}>{t('nudge.required')}</NudgeHint>
            </>
          ) : (
            <select
              className={fieldClass()}
              value={draft.supplierId}
              data-testid="field-supplier"
              onChange={(e) => {
                const sup = suppliers.find((s) => s.id === e.target.value);
                setDraft({ ...draft, supplierId: e.target.value, supplierName: sup?.name ?? '' });
              }}
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </label>
        <label className="text-sm sm:col-span-2">
          {t('wizard.delivery')} <span className="text-rose-600">*</span>
          <select
            className={fieldClass()}
            value={draft.deliveryLocation}
            onChange={(e) => setDraft({ ...draft, deliveryLocation: e.target.value })}
            data-testid="field-delivery"
          >
            {DELIVERY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {label(opt)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          {t('wizard.due')} <span className="text-rose-600">*</span>
          <input
            type="date"
            className={`${fieldClass()} ${dueNudge.className}`}
            value={draft.desiredDeliveryDate}
            onChange={(e) => setDraft({ ...draft, desiredDeliveryDate: e.target.value })}
            onBlur={dueNudge.onBlur}
            data-testid="field-delivery-date"
            {...dueNudge.attrs}
          />
          <NudgeHint show={dueNudge.hinted && !draft.desiredDeliveryDate}>{t('nudge.required')}</NudgeHint>
        </label>
        <label className="text-sm sm:col-span-3">
          {t('wizard.note')}
          <textarea
            className={fieldClass()}
            rows={3}
            value={draft.backgroundNote}
            onChange={(e) => setDraft({ ...draft, backgroundNote: e.target.value })}
          />
        </label>
      </InputGrid>
    </section>
  );
}

function Step2({
  draft,
  setDraft,
  subtotalExTax,
}: {
  draft: OrderDraft;
  setDraft: (d: OrderDraft) => void;
  subtotalExTax: number;
}) {
  const { t, label, formatYen } = useLocale();
  const updateLine = (id: string, patch: Partial<LineItem>) => {
    setDraft({ ...draft, lineItems: draft.lineItems.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  };

  const addFromMaster = (masterId: string) => {
    const row = partsMaster.find((p) => p.id === masterId);
    if (!row) return;
    setDraft({
      ...draft,
      lineItems: [
        ...draft.lineItems,
        {
          id: crypto.randomUUID(),
          partCode: row.partCode,
          name: row.name,
          modelNumber: row.modelNumber,
          quantity: 1,
          unit: row.defaultUnit,
          unitPrice: row.referenceUnitPrice,
        },
      ],
    });
  };

  const totals = draftTotals(draft);

  return (
    <section className="space-y-4" data-testid="wizard-step-2">
      <div className="rounded border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">{t('wizard.step2Title')}</h3>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            className="tactile-press rounded border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50"
            onClick={() => setDraft({ ...draft, lineItems: [...draft.lineItems, emptyLineItem()] })}
          >
            {t('wizard.addRow')}
          </button>
          <label className="flex items-center gap-2">
            <span className="text-slate-600">{t('wizard.addFromMaster')}</span>
            <select
              className="tactile-focus rounded border border-slate-300 px-2 py-1.5"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) addFromMaster(e.target.value);
                e.target.value = '';
              }}
              data-testid="parts-master-add"
            >
              <option value="">{t('wizard.select')}</option>
              {partsMaster.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-xs text-slate-700">
              <tr>
                <th className="p-2">{t('wizard.partCode')}</th>
                <th className="p-2">{t('wizard.nameRequired')}</th>
                <th className="p-2">{t('wizard.model')}</th>
                <th className="p-2">{t('wizard.qtyRequired')}</th>
                <th className="p-2">{t('wizard.unit')}</th>
                <th className="p-2">{t('wizard.priceRequired')}</th>
                <th className="p-2">{t('wizard.lineTotal')}</th>
                <th className="p-2" />
              </tr>
            </thead>
            <tbody>
              {draft.lineItems.map((line) => (
                <LineRow key={line.id} line={line} updateLine={updateLine} draft={draft} setDraft={setDraft} formatYen={formatYen} label={label} t={t} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="rounded border border-slate-200 bg-slate-50 p-4 text-sm">
        <p>
          {t('wizard.subtotal')} <strong className="tabular-nums">{formatYen(totals.subtotalExTax)}</strong>
        </p>
        <p>
          {t('wizard.tax')} <strong className="tabular-nums">{formatYen(totals.tax)}</strong>
        </p>
        <p>
          {t('wizard.total')} <strong className="tabular-nums">{formatYen(totals.totalInclTax)}</strong>
        </p>
        {subtotalExTax >= 500_000 && (
          <p className="mt-2 text-amber-900" data-testid="high-amount-note">
            {t('wizard.highAmount')}
          </p>
        )}
      </div>
    </section>
  );
}

function LineRow({
  line,
  updateLine,
  draft,
  setDraft,
  formatYen,
  label,
  t,
}: {
  line: LineItem;
  updateLine: (id: string, patch: Partial<LineItem>) => void;
  draft: OrderDraft;
  setDraft: (d: OrderDraft) => void;
  formatYen: (n: number) => string;
  label: (v: string) => string;
  t: ReturnType<typeof useLocale>['t'];
}) {
  const nameNudge = useNudgeTarget(`line-name-${line.id}`, !line.name.trim());
  const qtyNudge = useNudgeTarget(`line-qty-${line.id}`, !(line.quantity > 0));
  const priceNudge = useNudgeTarget(`line-price-${line.id}`, line.unitPrice < 0 || Number.isNaN(line.unitPrice));
  return (
    <tr className="border-t border-slate-100">
      <td className="p-1">
        <input className="tactile-focus w-28 rounded border border-slate-300 px-2 py-1" value={line.partCode} onChange={(e) => updateLine(line.id, { partCode: e.target.value })} />
      </td>
      <td className="p-1">
        <input className={`tactile-focus min-w-[140px] rounded border border-slate-300 px-2 py-1 ${nameNudge.className}`} value={line.name} onChange={(e) => updateLine(line.id, { name: e.target.value })} onBlur={nameNudge.onBlur} data-testid="line-item-name" {...nameNudge.attrs} />
      </td>
      <td className="p-1">
        <input className="tactile-focus w-28 rounded border border-slate-300 px-2 py-1" value={line.modelNumber} onChange={(e) => updateLine(line.id, { modelNumber: e.target.value })} />
      </td>
      <td className="p-1">
        <input type="number" min={1} className={`tactile-focus w-20 rounded border border-slate-300 px-2 py-1 ${qtyNudge.className}`} value={line.quantity} onChange={(e) => updateLine(line.id, { quantity: Number(e.target.value) })} onBlur={qtyNudge.onBlur} data-testid="line-item-qty" {...qtyNudge.attrs} />
      </td>
      <td className="p-1">
        <select className="tactile-focus rounded border border-slate-300 px-2 py-1" value={line.unit} onChange={(e) => updateLine(line.id, { unit: e.target.value as LineItem['unit'] })}>
          {(['個', '本', 'セット', '箱', 'm'] as const).map((u) => (
            <option key={u} value={u}>
              {label(u)}
            </option>
          ))}
        </select>
      </td>
      <td className="p-1">
        <input type="number" min={0} className={`tactile-focus w-28 rounded border border-slate-300 px-2 py-1 ${priceNudge.className}`} value={line.unitPrice} onChange={(e) => updateLine(line.id, { unitPrice: Number(e.target.value) })} onBlur={priceNudge.onBlur} data-testid="line-item-price" {...priceNudge.attrs} />
      </td>
      <td className="p-1 tabular-nums text-right">{formatYen(line.quantity * line.unitPrice)}</td>
      <td className="p-1">
        <button type="button" className="text-xs text-rose-700 underline" onClick={() => setDraft({ ...draft, lineItems: draft.lineItems.filter((l) => l.id !== line.id) })} disabled={draft.lineItems.length <= 1}>
          {t('wizard.delete')}
        </button>
      </td>
    </tr>
  );
}

function Step3({ draft, setDraft, subtotalExTax }: { draft: OrderDraft; setDraft: (d: OrderDraft) => void; subtotalExTax: number }) {
  const { t, label } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachmentInvalid = Boolean(validateStep3(draft.attachments, subtotalExTax));
  const zoneNudge = useNudgeTarget('step3-attachment-zone', attachmentInvalid);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const next: Attachment[] = [...draft.attachments];
    for (const file of Array.from(files)) {
      const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
      if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|png|jpg|jpeg|xlsx)$/i)) continue;
      let previewContent: string | undefined;
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        previewContent = await readFileAsDataUrl(file);
      }
      next.push({
        id: crypto.randomUUID(),
        fileName: file.name,
        sizeBytes: file.size,
        category: 'その他',
        mimeType: file.type || 'application/octet-stream',
        previewContent,
      });
    }
    setDraft({ ...draft, attachments: next });
  };

  const addSample = (kind: 'quote' | 'competitive' | 'drawing') => {
    const map = {
      quote: createSampleAttachment(crypto.randomUUID(), 'サンプル見積書.pdf', '見積書', 'Sample Mitsumori'),
      competitive: createSampleAttachment(crypto.randomUUID(), 'サンプル相見積書.pdf', '相見積書', 'Sample Competitive'),
      drawing: createSampleAttachment(crypto.randomUUID(), 'サンプル図面.pdf', '図面・仕様書', 'Sample Drawing'),
    };
    setDraft({ ...draft, attachments: [...draft.attachments, map[kind]] });
  };

  return (
    <section className="rounded border border-slate-200 bg-white p-4" data-testid="wizard-step-3">
      <h3 className="font-semibold text-slate-900">{t('wizard.step3Title')}</h3>
      <p className="mt-1 text-sm text-slate-600">{t('wizard.attachLead')}</p>

      <div
        className={`mt-4 rounded border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center ${zoneNudge.className}`}
        data-testid="step3-attachment-zone"
        {...zoneNudge.attrs}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void addFiles(e.dataTransfer.files);
        }}
      >
        <p className="text-sm text-slate-700">{t('wizard.drop')}</p>
        <button type="button" className="tactile-press mt-3 rounded border border-slate-400 bg-white px-3 py-1.5 text-sm" onClick={() => fileInputRef.current?.click()}>
          {t('wizard.chooseFile')}
        </button>
        <input ref={fileInputRef} type="file" multiple className="hidden" accept=".pdf,.png,.jpg,.jpeg,.xlsx" onChange={(e) => void addFiles(e.target.files)} />
      </div>
      <NudgeHint show={zoneNudge.hinted && attachmentInvalid}>{t('nudge.attachment')}</NudgeHint>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" data-testid="attach-sample-quote" className="tactile-press rounded border border-slate-300 bg-white px-3 py-1.5 text-xs hover:bg-slate-50" onClick={() => addSample('quote')}>
          {t('wizard.sampleQuote')}
        </button>
        <button type="button" data-testid="attach-sample-competitive" className="tactile-press rounded border border-slate-300 bg-white px-3 py-1.5 text-xs hover:bg-slate-50" onClick={() => addSample('competitive')}>
          {t('wizard.sampleCompetitive')}
        </button>
        <button type="button" className="tactile-press rounded border border-slate-300 bg-white px-3 py-1.5 text-xs hover:bg-slate-50" onClick={() => addSample('drawing')}>
          {t('wizard.sampleDrawing')}
        </button>
      </div>

      {draft.attachments.length > 0 && (
        <ul className="mt-4 space-y-2">
          {draft.attachments.map((att) => (
            <li key={att.id} className="flex flex-wrap items-center gap-2 rounded border border-slate-200 p-2 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium">{att.fileName}</span>
              <select
                value={att.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    attachments: draft.attachments.map((a) =>
                      a.id === att.id ? { ...a, category: e.target.value as AttachmentCategory } : a,
                    ),
                  })
                }
                className="tactile-focus rounded border border-slate-300 px-2 py-1 text-xs"
              >
                {(['見積書', '相見積書', '図面・仕様書', 'その他'] as const).map((c) => (
                  <option key={c} value={c}>
                    {label(c)}
                  </option>
                ))}
              </select>
              <button type="button" className="text-xs text-rose-700 underline" onClick={() => setDraft({ ...draft, attachments: draft.attachments.filter((a) => a.id !== att.id) })}>
                {t('wizard.delete')}
              </button>
            </li>
          ))}
        </ul>
      )}
      {subtotalExTax >= 500_000 && (
        <p className="mt-3 text-sm text-amber-900">{t('wizard.needCompetitive')}</p>
      )}
    </section>
  );
}

function Step4({ draft, setDraft, totalInclTax }: { draft: OrderDraft; setDraft: (d: OrderDraft) => void; totalInclTax: number }) {
  const { t, label, formatYen } = useLocale();
  const approvers = employees.filter((e) => e.canApprove);
  const approvalOnly = draft.approvalSteps.filter((s) => s.role !== '起票');
  const routeInvalid = Boolean(validateStep4(draft.approvalSteps));
  const routeNudge = useNudgeTarget('approval-route-list', routeInvalid);

  return (
    <section className="space-y-4" data-testid="wizard-step-4">
      <h3 className="font-semibold text-slate-900">{t('wizard.step4Title')}</h3>
      <p className="text-sm text-slate-600">{t('wizard.routeLead', { amount: formatYen(totalInclTax) })}</p>
      <button
        type="button"
        className="tactile-press rounded border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50"
        onClick={() => setDraft({ ...draft, approvalSteps: buildAutoApprovalSteps(totalInclTax, defaultApplicant.id) })}
        data-testid="reset-approval-route"
      >
        {t('wizard.resetRoute')}
      </button>
      <div className={`space-y-2 ${routeNudge.className}`} data-testid="approval-route-list" {...routeNudge.attrs}>
        {draft.approvalSteps.map((step) => {
          if (step.role === '起票') {
            return (
              <div key={step.id} className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                {t('wizard.draftedBy', { name: employeeName(step.approverEmployeeId ?? defaultApplicant.id) })}
              </div>
            );
          }
          return (
            <div key={step.id} className="flex flex-wrap items-center gap-2 rounded border border-slate-200 bg-white p-3">
              <span className="w-16 text-sm font-medium">{label(step.role)}</span>
              <select
                className="tactile-focus min-w-[200px] flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm"
                value={step.approverEmployeeId ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    approvalSteps: draft.approvalSteps.map((s) =>
                      s.id === step.id ? { ...s, approverEmployeeId: e.target.value } : s,
                    ),
                  })
                }
              >
                {approvers.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}（{e.department}）
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="text-xs text-slate-600 underline"
                onClick={() => setDraft({ ...draft, approvalSteps: reorderStep(draft.approvalSteps, step.id, 'up') })}
              >
                {t('wizard.moveUp')}
              </button>
              <button
                type="button"
                className="text-xs text-slate-600 underline"
                onClick={() => setDraft({ ...draft, approvalSteps: reorderStep(draft.approvalSteps, step.id, 'down') })}
              >
                {t('wizard.moveDown')}
              </button>
              <button
                type="button"
                className="text-xs text-rose-700 underline"
                onClick={() => setDraft({ ...draft, approvalSteps: removeApprovalStep(draft.approvalSteps, step.id) })}
              >
                {t('wizard.delete')}
              </button>
            </div>
          );
        })}
        {approvalOnly.length === 0 && <p className="text-sm text-rose-700">{t('wizard.noSteps')}</p>}
      </div>
      <NudgeHint show={routeNudge.hinted && routeInvalid}>{t('nudge.route')}</NudgeHint>
      <label className="block text-sm">
        {t('wizard.addStep')}
        <select
          className="tactile-focus mt-1 rounded border border-slate-300 px-2 py-1.5"
          defaultValue=""
          onChange={(e) => {
            const role = e.target.value as Exclude<ApprovalRole, '起票'>;
            if (!role) return;
            setDraft({ ...draft, approvalSteps: addApprovalStep(draft.approvalSteps, role, approvers[0].id) });
            e.target.value = '';
          }}
        >
          <option value="">{t('wizard.pickRole')}</option>
          <option value="課長">{label('課長')}</option>
          <option value="部長">{label('部長')}</option>
          <option value="購買部">{label('購買部')}</option>
          <option value="役員">{label('役員')}</option>
        </select>
      </label>
      <fieldset className="rounded border border-slate-200 p-4">
        <legend className="px-1 text-sm font-medium">{t('wizard.cc')}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {employees.map((emp) => (
            <label key={emp.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.ccEmployeeIds.includes(emp.id)}
                onChange={(e) => {
                  const ids = e.target.checked
                    ? [...draft.ccEmployeeIds, emp.id]
                    : draft.ccEmployeeIds.filter((id) => id !== emp.id);
                  setDraft({ ...draft, ccEmployeeIds: ids });
                }}
              />
              {emp.name}（{emp.department}）
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

function Step5({
  draft,
  setStep,
  totals,
}: {
  draft: OrderDraft;
  setStep: (n: number) => void;
  totals: ReturnType<typeof draftTotals>;
}) {
  const { t, label, formatYen } = useLocale();
  const incomplete =
    Boolean(validateStep1(draft)) ||
    Boolean(validateStep2(draft.lineItems)) ||
    Boolean(validateStep3(draft.attachments, totals.subtotalExTax)) ||
    Boolean(validateStep4(draft.approvalSteps));
  return (
    <section className="space-y-4" data-testid="wizard-step-5">
      <h3 className="font-semibold text-slate-900">{t('wizard.step5Title')}</h3>
      <SummaryBlock title={t('detail.basic')} onEdit={() => setStep(1)} incomplete={incomplete && Boolean(validateStep1(draft))} nudgeId="summary-step-1">
        <p className="text-sm text-slate-800">
          {label(draft.orderType)} / {draft.title}
        </p>
        <p className="text-sm text-slate-600">
          {draft.manufacturingOrderCode} · {draft.supplierName} · {label(draft.deliveryLocation)} · {t('wizard.dueShort')} {draft.desiredDeliveryDate}
        </p>
      </SummaryBlock>
      <SummaryBlock title={t('wizard.linesAmount')} onEdit={() => setStep(2)} incomplete={incomplete && Boolean(validateStep2(draft.lineItems))} nudgeId="summary-step-2">
        <LineItemsTable items={draft.lineItems} showFooter />
      </SummaryBlock>
      <SummaryBlock title={t('detail.attachments')} onEdit={() => setStep(3)} incomplete={incomplete && Boolean(validateStep3(draft.attachments, totals.subtotalExTax))} nudgeId="summary-step-3">
        <AttachmentList attachments={draft.attachments} />
      </SummaryBlock>
      <SummaryBlock title={t('wizard.route')} onEdit={() => setStep(4)} incomplete={incomplete && Boolean(validateStep4(draft.approvalSteps))} nudgeId="summary-step-4">
        <ApprovalTimeline steps={draft.approvalSteps} />
        {draft.ccEmployeeIds.length > 0 && (
          <p className="mt-2 text-sm text-slate-600">
            CC: {draft.ccEmployeeIds.map((id) => employeeName(id)).join('、')}
          </p>
        )}
      </SummaryBlock>
      <p className="text-sm text-slate-600">
        {t('wizard.total')} <strong className="tabular-nums">{formatYen(totals.totalInclTax)}</strong> — {t('wizard.afterSubmit')}
      </p>
    </section>
  );
}

function SummaryBlock({
  title,
  onEdit,
  children,
  incomplete,
  nudgeId,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
  incomplete: boolean;
  nudgeId: string;
}) {
  const { t } = useLocale();
  const nudge = useNudgeTarget(nudgeId, incomplete);
  return (
    <div className={`rounded border border-slate-200 bg-white p-4 ${nudge.className}`} {...nudge.attrs}>
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-medium text-slate-900">{title}</h4>
        <button type="button" className="text-sm text-blue-700 underline" onClick={onEdit}>
          {t('wizard.revise')}
        </button>
      </div>
      <div className="mt-3">{children}</div>
      <NudgeHint show={nudge.hinted && incomplete}>{t('nudge.summaryBlock')}</NudgeHint>
    </div>
  );
}

function InputGrid({ children }: { children: ReactNode }) {
  return <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
