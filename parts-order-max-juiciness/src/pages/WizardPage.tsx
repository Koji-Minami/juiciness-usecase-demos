import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatedYen } from '../lib/ui/AnimatedYen';
import { burstMinorCelebration } from '../lib/ui/confetti';
import { JuicyButton } from '../lib/ui/JuicyButton';
import { useJuicinessLab } from '../lib/ui/lab/juicinessLabContext';
import { WAIT_MS } from '../lib/ui/lab/types';
import { specimenAttr } from '../lib/ui/Specimen';
import { ambiguousAlertClass, requiredShakeClass } from '../lib/ui/selectThenNavigate';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { WizardProgress } from '../components/wizard/WizardProgress';
import { ApprovalTimeline } from '../components/orders/ApprovalTimeline';
import { LineItemsTable } from '../components/orders/LineItemsTable';
import { AttachmentList } from '../components/orders/AttachmentList';
import { useOrders } from '../context/OrderContext';
import { defaultApplicant, employees } from '../data/employees';
import { partsMaster } from '../data/partsMaster';
import { suppliers } from '../data/suppliers';
import { useLocale } from '../i18n/LocaleProvider';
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
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId?: string }>();
  const { orders, getOrder, upsertOrder } = useOrders();
  const lab = useJuicinessLab();
  const { t, translateError, displayText } = useLocale();
  const editingOrder = orderId ? getOrder(orderId) : undefined;
  const isEdit = Boolean(editingOrder);

  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<OrderDraft>(() => (editingOrder ? orderToDraft(editingOrder) : emptyDraft()));
  const [transitioning, setTransitioning] = useState(false);
  const initializedRoute = useRef(false);

  const totals = useMemo(() => draftTotals(draft), [draft]);

  useEffect(() => {
    if (step === 4 && draft.approvalSteps.length === 0 && !initializedRoute.current) {
      setDraft((d) => ({ ...d, approvalSteps: buildAutoApprovalSteps(totals.totalInclTax, defaultApplicant.id) }));
      initializedRoute.current = true;
    }
  }, [step, draft.approvalSteps.length, totals.totalInclTax]);

  const goNext = () => {
    if (transitioning) return;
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
    setTransitioning(true);
    lab.addWait(WAIT_MS.wizard);
    burstMinorCelebration();
    window.setTimeout(() => {
      setStep((s) => Math.min(5, s + 1));
      setTransitioning(false);
    }, WAIT_MS.wizard);
  };

  const saveOrder = (asDraft: boolean) => {
    if (transitioning) return;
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

    void lab.theatricalWait(WAIT_MS.action).then(async () => {
      upsertOrder(saved);
      if (asDraft) {
        burstMinorCelebration();
        await lab.showBlessing(t('blessing.draftTitle'), t('blessing.draftBody'));
        navigate(`/orders/${saved.id}`);
        return;
      }
      lab.recordSubmit();
      navigate(`/orders/${saved.id}`, { state: { justSubmitted: true } });
    });
  };

  return (
    <div className="space-y-6" data-testid="wizard-page">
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
        <div
          className={ambiguousAlertClass()}
          role="alert"
          {...specimenAttr('意味の曖昧化', 'エラーも同じ赤shake', '未入力・エラー・警告を同じ赤と震えで表現する')}
        >
          {error}
        </div>
      )}

      <fieldset disabled={transitioning} className="min-w-0 border-0 p-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            {...specimenAttr('待ち時間', 'ウィザード遷移ロック', '次へ操作のあと400msスライドし、その間は入力できない')}
          >
            {step === 1 && <Step1 draft={draft} setDraft={setDraft} />}
            {step === 2 && <Step2 draft={draft} setDraft={setDraft} subtotalExTax={totals.subtotalExTax} />}
            {step === 3 && <Step3 draft={draft} setDraft={setDraft} subtotalExTax={totals.subtotalExTax} />}
            {step === 4 && <Step4 draft={draft} setDraft={setDraft} totalInclTax={totals.totalInclTax} />}
            {step === 5 && <Step5 draft={draft} setStep={setStep} totals={totals} />}
          </motion.div>
        </AnimatePresence>
      </fieldset>

      <WizardNav
        step={step}
        setStep={setStep}
        setError={setError}
        saveOrder={saveOrder}
        onNext={goNext}
        transitioning={transitioning}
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
  transitioning,
}: {
  step: number;
  setStep: (n: number | ((s: number) => number)) => void;
  setError: (e: string | null) => void;
  saveOrder: (asDraft: boolean) => void;
  onNext: () => void;
  transitioning: boolean;
}) {
  const { t } = useLocale();
  return (
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <div className="flex gap-2">
          {step > 1 && (
            <JuicyButton
              variant="secondary"
              onClick={() => {
                setError(null);
                setStep((s) => s - 1);
              }}
            >
              {t('wizard.back')}
            </JuicyButton>
          )}
          <Link
            to="/"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm hover:bg-slate-50"
          >
            {t('wizard.cancel')}
          </Link>
        </div>
        <div className="flex gap-2">
          <JuicyButton variant="secondary" data-testid="save-draft" onClick={() => saveOrder(true)}>
            {t('wizard.saveDraft')}
          </JuicyButton>
          {step < 5 ? (
            <JuicyButton variant="primary" data-testid="wizard-next" onClick={onNext} disabled={transitioning}>
              {t('wizard.next')}
            </JuicyButton>
          ) : (
            <JuicyButton variant="primary" className="from-violet-500 to-blue-700" data-testid="submit-order" onClick={() => saveOrder(false)}>
              {t('wizard.submit')}
            </JuicyButton>
          )}
        </div>
      </div>
  );
}

function fieldClass(empty = false) {
  return `mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 ${requiredShakeClass(empty)}`;
}

function Step1({ draft, setDraft }: { draft: OrderDraft; setDraft: (d: OrderDraft) => void }) {
  const { t, label } = useLocale();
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
            className={fieldClass(!draft.title.trim())}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder={t('wizard.titlePlaceholder')}
            data-testid="field-title"
          />
        </label>
        <label className="text-sm">
          {t('wizard.mfg')} <span className="text-rose-600">*</span>
          <input
            className={fieldClass(!draft.manufacturingOrderCode.trim())}
            value={draft.manufacturingOrderCode}
            onChange={(e) => setDraft({ ...draft, manufacturingOrderCode: e.target.value })}
            placeholder="MFG-2026-0842"
            data-testid="field-mfg-code"
          />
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
            <input
              className={fieldClass(!draft.supplierName.trim())}
              value={draft.supplierName}
              onChange={(e) => setDraft({ ...draft, supplierName: e.target.value, supplierId: '' })}
              placeholder={t('wizard.supplierPlaceholder')}
              data-testid="field-supplier-free"
            />
          ) : (
            <select
              className={fieldClass(!draft.supplierName.trim())}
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
            className={fieldClass(!draft.deliveryLocation.trim())}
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
            className={fieldClass(!draft.desiredDeliveryDate)}
            value={draft.desiredDeliveryDate}
            onChange={(e) => setDraft({ ...draft, desiredDeliveryDate: e.target.value })}
            data-testid="field-delivery-date"
          />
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
            className="rounded border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50"
            onClick={() => setDraft({ ...draft, lineItems: [...draft.lineItems, emptyLineItem()] })}
          >
            {t('wizard.addRow')}
          </button>
          <label className="flex items-center gap-2">
            <span className="text-slate-600">{t('wizard.addFromMaster')}</span>
            <select
              className="rounded border border-slate-300 px-2 py-1.5"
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
              {draft.lineItems.map((line, rowIndex) => (
                <motion.tr
                  key={line.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24, delay: rowIndex * 0.03 }}
                  className="border-t border-slate-100"
                >
                  <td className="p-1">
                    <input className="w-28 rounded border border-slate-300 px-2 py-1" value={line.partCode} onChange={(e) => updateLine(line.id, { partCode: e.target.value })} />
                  </td>
                  <td className="p-1">
                    <input className={`min-w-[140px] rounded border border-slate-300 px-2 py-1 ${requiredShakeClass(!line.name.trim())}`} value={line.name} onChange={(e) => updateLine(line.id, { name: e.target.value })} data-testid="line-item-name" />
                  </td>
                  <td className="p-1">
                    <input className="w-28 rounded border border-slate-300 px-2 py-1" value={line.modelNumber} onChange={(e) => updateLine(line.id, { modelNumber: e.target.value })} />
                  </td>
                  <td className="p-1">
                    <input type="number" min={1} className={`w-20 rounded border border-slate-300 px-2 py-1 ${requiredShakeClass(!(line.quantity > 0))}`} value={line.quantity} onChange={(e) => updateLine(line.id, { quantity: Number(e.target.value) })} data-testid="line-item-qty" />
                  </td>
                  <td className="p-1">
                    <select className="rounded border border-slate-300 px-2 py-1" value={line.unit} onChange={(e) => updateLine(line.id, { unit: e.target.value as LineItem['unit'] })}>
                      {(['個', '本', 'セット', '箱', 'm'] as const).map((u) => (
                        <option key={u} value={u}>
                          {label(u)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-1">
                    <input type="number" min={0} className={`w-28 rounded border border-slate-300 px-2 py-1 ${requiredShakeClass(!(line.unitPrice > 0))}`} value={line.unitPrice} onChange={(e) => updateLine(line.id, { unitPrice: Number(e.target.value) })} data-testid="line-item-price" />
                  </td>
                  <td className="p-1 tabular-nums text-right">{formatYen(line.quantity * line.unitPrice)}</td>
                  <td className="p-1">
                    <JuicyButton
                      variant="danger"
                      className="px-2 py-1 text-xs"
                      disabled={draft.lineItems.length <= 1}
                      onClick={() => setDraft({ ...draft, lineItems: draft.lineItems.filter((l) => l.id !== line.id) })}
                    >
                      {t('wizard.delete')}
                    </JuicyButton>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <motion.div layout className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-violet-50/40 p-4 text-sm shadow-inner">
        <p>
          {t('wizard.subtotal')}{' '}
          <strong>
            <AnimatedYen value={totals.subtotalExTax} />
          </strong>
        </p>
        <p>
          {t('wizard.tax')}{' '}
          <strong>
            <AnimatedYen value={totals.tax} />
          </strong>
        </p>
        <p>
          {t('wizard.total')}{' '}
          <strong className="text-blue-900">
            <AnimatedYen value={totals.totalInclTax} />
          </strong>
        </p>
        {subtotalExTax >= 500_000 && (
          <p className={`mt-2 ${ambiguousAlertClass()}`} data-testid="high-amount-note">
            {t('wizard.highAmount')}
          </p>
        )}
      </motion.div>
    </section>
  );
}

function Step3({ draft, setDraft, subtotalExTax }: { draft: OrderDraft; setDraft: (d: OrderDraft) => void; subtotalExTax: number }) {
  const { t, label } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dropBump, setDropBump] = useState(false);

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
    setDropBump(true);
    window.setTimeout(() => setDropBump(false), 450);
  };

  const addSample = (kind: 'quote' | 'competitive' | 'drawing') => {
    const map = {
      quote: createSampleAttachment(crypto.randomUUID(), 'サンプル見積書.pdf', '見積書', 'Sample Mitsumori'),
      competitive: createSampleAttachment(crypto.randomUUID(), 'サンプル相見積書.pdf', '相見積書', 'Sample Competitive'),
      drawing: createSampleAttachment(crypto.randomUUID(), 'サンプル図面.pdf', '図面・仕様書', 'Sample Drawing'),
    };
    setDraft({ ...draft, attachments: [...draft.attachments, map[kind]] });
    setDropBump(true);
    window.setTimeout(() => setDropBump(false), 450);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm" data-testid="wizard-step-3">
      <h3 className="font-semibold text-slate-900">{t('wizard.step3Title')}</h3>
      <p className="mt-1 text-sm text-slate-600">{t('wizard.attachLead')}</p>

      <motion.div
        animate={dropBump ? { scale: [1, 1.04, 0.98, 1], borderColor: ['#cbd5e1', '#3b82f6', '#cbd5e1'] } : { scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
        className={`mt-4 rounded-xl border-2 border-dashed border-slate-300 bg-gradient-to-b from-slate-50 to-blue-50/30 p-8 text-center ${requiredShakeClass(!draft.attachments.some((a) => a.category === '見積書'))}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void addFiles(e.dataTransfer.files);
        }}
      >
        <p className="text-sm text-slate-700">{t('wizard.drop')}</p>
        <JuicyButton variant="secondary" className="mt-3 px-3 py-1.5 text-sm" onClick={() => fileInputRef.current?.click()}>
          {t('wizard.chooseFile')}
        </JuicyButton>
        <input ref={fileInputRef} type="file" multiple className="hidden" accept=".pdf,.png,.jpg,.jpeg,.xlsx" onChange={(e) => void addFiles(e.target.files)} />
      </motion.div>

      <div className="mt-3 flex flex-wrap gap-2">
        <JuicyButton variant="secondary" className="px-3 py-1.5 text-xs" data-testid="attach-sample-quote" onClick={() => addSample('quote')}>
          {t('wizard.sampleQuote')}
        </JuicyButton>
        <JuicyButton variant="secondary" className="px-3 py-1.5 text-xs" data-testid="attach-sample-competitive" onClick={() => addSample('competitive')}>
          {t('wizard.sampleCompetitive')}
        </JuicyButton>
        <JuicyButton variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => addSample('drawing')}>
          {t('wizard.sampleDrawing')}
        </JuicyButton>
      </div>

      {draft.attachments.length > 0 && (
        <ul className="mt-4 space-y-2">
          {draft.attachments.map((att, attIndex) => (
            <motion.li
              key={att.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22, delay: attIndex * 0.04 }}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 text-sm shadow-sm"
            >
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
                className="rounded border border-slate-300 px-2 py-1 text-xs"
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
            </motion.li>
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

  return (
    <section className="space-y-4" data-testid="wizard-step-4">
      <h3 className="font-semibold text-slate-900">{t('wizard.step4Title')}</h3>
      <p className="text-sm text-slate-600">{t('wizard.routeLead', { amount: formatYen(totalInclTax) })}</p>
      <button
        type="button"
        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50"
        onClick={() => setDraft({ ...draft, approvalSteps: buildAutoApprovalSteps(totalInclTax, defaultApplicant.id) })}
        data-testid="reset-approval-route"
      >
        {t('wizard.resetRoute')}
      </button>
      <div className="space-y-2" data-testid="approval-route-list">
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
                className={`min-w-[200px] flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm ${requiredShakeClass(!step.approverEmployeeId)}`}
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
      <label className="block text-sm">
        {t('wizard.addStep')}
        <select
          className="mt-1 rounded border border-slate-300 px-2 py-1.5"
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
                  if (e.target.checked) burstMinorCelebration();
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
  return (
    <section className="space-y-4" data-testid="wizard-step-5">
      <h3 className="font-semibold text-slate-900">{t('wizard.step5Title')}</h3>
      <SummaryBlock title={t('detail.basic')} onEdit={() => setStep(1)}>
        <p className="text-sm text-slate-800">
          {label(draft.orderType)} / {draft.title}
        </p>
        <p className="text-sm text-slate-600">
          {draft.manufacturingOrderCode} · {draft.supplierName} · {label(draft.deliveryLocation)} · {t('wizard.dueShort')} {draft.desiredDeliveryDate}
        </p>
      </SummaryBlock>
      <SummaryBlock title={t('wizard.linesAmount')} onEdit={() => setStep(2)}>
        <LineItemsTable items={draft.lineItems} showFooter />
      </SummaryBlock>
      <SummaryBlock title={t('detail.attachments')} onEdit={() => setStep(3)}>
        <AttachmentList attachments={draft.attachments} />
      </SummaryBlock>
      <SummaryBlock title={t('wizard.route')} onEdit={() => setStep(4)}>
        <ApprovalTimeline steps={draft.approvalSteps} />
        {draft.ccEmployeeIds.length > 0 && (
          <p className="mt-2 text-sm text-slate-600">
            CC: {draft.ccEmployeeIds.map((id) => employeeName(id)).join('、')}
          </p>
        )}
      </SummaryBlock>
      <p className="text-sm text-slate-600">
        {t('wizard.total')} <strong>{formatYen(totals.totalInclTax)}</strong> — {t('wizard.afterSubmit')}
      </p>
    </section>
  );
}

function SummaryBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  const { t } = useLocale();
  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-medium text-slate-900">{title}</h4>
        <button type="button" className="text-sm text-blue-700 underline" onClick={onEdit}>
          {t('wizard.revise')}
        </button>
      </div>
      <div className="mt-3">{children}</div>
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