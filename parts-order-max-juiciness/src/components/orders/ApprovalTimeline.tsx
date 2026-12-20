import { motion } from 'motion/react';
import type { ApprovalStep } from '../../types/order';
import { employeeName, employeeRoleLine } from '../../utils/approvalRoute';
import { formatDateTime } from '../../utils/totals';

const statusStyle: Record<ApprovalStep['status'], string> = {
  完了: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  承認待ち: 'border-amber-300 bg-amber-50 text-amber-900',
  差し戻し: 'border-rose-300 bg-rose-50 text-rose-900',
  未着手: 'border-slate-200 bg-slate-50 text-slate-600',
};

export function ApprovalTimeline({ steps }: { steps: ApprovalStep[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => {
        const isPending = step.status === '承認待ち';
        const isDone = step.status === '完了';
        return (
          <motion.li
            key={step.id}
            className="flex gap-3"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.08, type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className="flex flex-col items-center">
              <motion.span
                animate={
                  isPending
                    ? { scale: [1, 1.12, 1], boxShadow: ['0 0 0 0 rgb(251 191 36 / 0.4)', '0 0 0 8px rgb(251 191 36 / 0)', '0 0 0 0 rgb(251 191 36 / 0)'] }
                    : isDone
                      ? { scale: 1 }
                      : { scale: 1 }
                }
                transition={isPending ? { repeat: Infinity, duration: 2.2 } : undefined}
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                  isDone
                    ? 'border-emerald-400 bg-emerald-500 text-white'
                    : isPending
                      ? 'juicy-timeline-pending border-amber-400 bg-amber-100 text-amber-900'
                      : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {isDone ? '✓' : index + 1}
              </motion.span>
              {index < steps.length - 1 && (
                <motion.span
                  className="mt-1 w-0.5 flex-1 rounded-full bg-gradient-to-b from-slate-300 to-slate-200"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  style={{ originY: 0 }}
                  transition={{ delay: index * 0.08 + 0.1, duration: 0.4 }}
                />
              )}
            </div>
            <motion.div
              layout
              className={`flex-1 rounded-xl border p-3 ${
                isPending ? 'juicy-approval-active border-amber-300 bg-gradient-to-br from-amber-50 to-white' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">{step.role}</span>
                <span className={`rounded border px-2 py-0.5 text-xs ${statusStyle[step.status]}`}>{step.status}</span>
              </div>
              {step.approverEmployeeId && (
                <p className="mt-1 text-sm text-slate-800">
                  {employeeName(step.approverEmployeeId)}
                  <span className="ml-2 text-xs text-slate-500">{employeeRoleLine(step.approverEmployeeId)}</span>
                </p>
              )}
              {step.actedAt && <p className="mt-1 text-xs text-slate-500">{formatDateTime(step.actedAt)}</p>}
              {step.comment && <p className="mt-2 rounded bg-slate-50 px-2 py-1 text-sm text-slate-700">{step.comment}</p>}
            </motion.div>
          </motion.li>
        );
      })}
    </ol>
  );
}