import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { enterTransition } from '../../lib/ui/motionTokens';
import { useLocale } from '../../i18n/LocaleProvider';
import type { ApprovalStep } from '../../types/order';
import { employeeName, employeeRoleLine } from '../../utils/approvalRoute';

const statusStyle: Record<ApprovalStep['status'], string> = {
  完了: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  承認待ち: 'border-amber-300 bg-amber-50 text-amber-900',
  差し戻し: 'border-rose-300 bg-rose-50 text-rose-900',
  未着手: 'border-slate-200 bg-slate-50 text-slate-600',
};

export function ApprovalTimeline({ steps }: { steps: ApprovalStep[] }) {
  const { t, label, displayText, formatDateTime } = useLocale();
  const [prevStatuses, setPrevStatuses] = useState(() => steps.map((s) => s.status));

  useEffect(() => {
    setPrevStatuses(steps.map((s) => s.status));
  }, [steps]);

  return (
    <ol className="space-y-3">
      {steps.map((step, index) => {
        const current = step.status === '承認待ち';
        const justCompleted = prevStatuses[index] === '承認待ち' && step.status === '完了';
        const justBecameCurrent = prevStatuses[index] !== '承認待ち' && current;
        const connectorDone = step.status === '完了';
        return (
          <li key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-700">
                {step.status === '完了' ? (
                  <svg
                    className={`h-3.5 w-3.5 text-emerald-700 ${justCompleted ? 'tactile-check-in' : ''}`}
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              {index < steps.length - 1 && (
                <span className={`mt-1 w-px flex-1 ${connectorDone ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              )}
            </div>
            <motion.div
              className={`flex-1 rounded border p-3 ${
                current
                  ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-400/25'
                  : 'border-slate-200 bg-white'
              }`}
              data-current-step={current ? 'true' : undefined}
              initial={justBecameCurrent ? { opacity: 0.7, x: -4 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={enterTransition}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">{label(step.role)}</span>
                <span className={`rounded border px-2 py-0.5 text-xs ${statusStyle[step.status]}`}>{label(step.status)}</span>
                {current && (
                  <span className="rounded border border-amber-400 bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-950">
                    {t('timeline.current')}
                  </span>
                )}
              </div>
              {step.approverEmployeeId && (
                <p className="mt-1 text-sm text-slate-800">
                  {employeeName(step.approverEmployeeId)}
                  <span className="ml-2 text-xs text-slate-500">{employeeRoleLine(step.approverEmployeeId)}</span>
                </p>
              )}
              {step.actedAt && <p className="mt-1 text-xs text-slate-500">{formatDateTime(step.actedAt)}</p>}
              {step.comment && <p className="mt-2 rounded bg-slate-50 px-2 py-1 text-sm text-slate-700">{displayText(step.comment)}</p>}
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}
