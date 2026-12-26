import { motion } from 'motion/react';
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
  return (
    <ol className="space-y-3" data-testid="approval-timeline">
      {steps.map((step, index) => {
        const isPending = step.status === '承認待ち';
        const isDone = step.status === '完了';
        const delay = index * 0.16;
        return (
          <motion.li
            key={`${step.id}-${step.status}`}
            className="flex gap-3"
            initial={{ opacity: 0, x: -48, scale: 0.82, rotate: -3 }}
            animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
            transition={{ delay, type: 'spring', stiffness: 420, damping: 18 }}
          >
            <div className="flex flex-col items-center">
              <motion.span
                initial={{ scale: 0, rotate: -120 }}
                animate={
                  isPending
                    ? { scale: [1, 1.18, 1], rotate: 0, boxShadow: ['0 0 0 0 rgb(251 191 36 / 0.4)', '0 0 0 10px rgb(251 191 36 / 0)', '0 0 0 0 rgb(251 191 36 / 0)'] }
                    : isDone
                      ? { scale: [0, 1.28, 1], rotate: 0 }
                      : { scale: 1, rotate: 0 }
                }
                transition={
                  isPending
                    ? { delay, repeat: Infinity, duration: 1.6 }
                    : { delay: delay + 0.08, type: 'spring', stiffness: 520, damping: 14 }
                }
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                  isDone
                    ? 'border-emerald-400 bg-emerald-500 text-white shadow-md shadow-emerald-400/50'
                    : isPending
                      ? 'juicy-timeline-pending border-amber-400 bg-amber-100 text-amber-900'
                      : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {isDone ? '✓' : index + 1}
              </motion.span>
              {index < steps.length - 1 && (
                <motion.span
                  className={`mt-1 w-1 flex-1 rounded-full ${
                    isDone ? 'bg-gradient-to-b from-emerald-400 to-emerald-200' : 'bg-gradient-to-b from-slate-300 to-slate-200'
                  }`}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  style={{ originY: 0 }}
                  transition={{ delay: delay + 0.12, duration: 0.38, ease: 'easeOut' }}
                />
              )}
            </div>
            <motion.div
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={
                isDone
                  ? { opacity: 1, y: 0, boxShadow: ['0 0 0 0 rgb(16 185 129 / 0)', '0 0 0 8px rgb(16 185 129 / 0.28)', '0 10px 24px rgb(16 185 129 / 0.12)'] }
                  : { opacity: 1, y: 0 }
              }
              transition={{ delay: delay + 0.05, duration: 0.55 }}
              whileHover={{ scale: 1.02, y: -3, boxShadow: '0 12px 24px rgb(251 191 36 / 0.22)' }}
              className={`flex-1 rounded-xl border p-3 ${
                isPending
                  ? 'juicy-approval-active border-amber-400 bg-gradient-to-br from-amber-100 via-orange-50 to-white'
                  : isDone
                    ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-white'
                    : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">{label(step.role)}</span>
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={isPending ? { scale: [1, 1.12, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
                  transition={isPending ? { delay, duration: 1.1, repeat: Infinity } : { delay: delay + 0.1, type: 'spring', stiffness: 480, damping: 16 }}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                    isPending
                      ? 'border-amber-500 bg-amber-400 text-amber-950 shadow-md shadow-amber-400/50'
                      : isDone
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-400/40'
                        : statusStyle[step.status]
                  }`}
                >
                  {isPending ? t('hero.rolePending', { role: label(step.role) }) : isDone ? (step.role === '起票' ? label('完了') : label('承認済み')) : label(step.status)}
                </motion.span>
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
          </motion.li>
        );
      })}
    </ol>
  );
}
