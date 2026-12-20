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
      {steps.map((step, index) => (
        <li key={step.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-700">
              {index + 1}
            </span>
            {index < steps.length - 1 && <span className="mt-1 w-px flex-1 bg-slate-200" />}
          </div>
          <div className="flex-1 rounded border border-slate-200 bg-white p-3">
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
          </div>
        </li>
      ))}
    </ol>
  );
}