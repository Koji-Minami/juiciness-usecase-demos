import { employees } from '../data/employees';
import type { ApprovalRole, ApprovalStep } from '../types/order';

const ROLE_DEFAULT_APPROVER: Record<Exclude<ApprovalRole, '起票'>, string> = {
  課長: 'emp-002',
  部長: 'emp-003',
  購買部: 'emp-006',
  役員: 'emp-007',
};

export function recommendedApproverRoles(totalInclTax: number): Exclude<ApprovalRole, '起票'>[] {
  if (totalInclTax <= 100_000) return ['課長'];
  if (totalInclTax <= 1_000_000) return ['課長', '部長'];
  return ['課長', '部長', '購買部', '役員'];
}

export function buildApprovalSteps(
  roles: Exclude<ApprovalRole, '起票'>[],
  applicantEmployeeId: string,
): ApprovalStep[] {
  const now = new Date().toISOString();
  const steps: ApprovalStep[] = [
    {
      id: crypto.randomUUID(),
      role: '起票',
      status: '完了',
      approverEmployeeId: applicantEmployeeId,
      actedAt: now,
      comment: '発注申請を起票しました',
    },
  ];
  for (const role of roles) {
    steps.push({
      id: crypto.randomUUID(),
      role,
      status: '未着手',
      approverEmployeeId: ROLE_DEFAULT_APPROVER[role],
    });
  }
  return steps;
}

export function buildAutoApprovalSteps(totalInclTax: number, applicantEmployeeId: string): ApprovalStep[] {
  return buildApprovalSteps(recommendedApproverRoles(totalInclTax), applicantEmployeeId);
}

export function activatePendingApproval(steps: ApprovalStep[]): ApprovalStep[] {
  const next = steps.map((s) => ({ ...s }));
  const firstPending = next.find((s) => s.role !== '起票' && s.status === '未着手');
  if (firstPending) firstPending.status = '承認待ち';
  return next;
}

export function getCurrentApprovalStep(steps: ApprovalStep[]): ApprovalStep | undefined {
  return steps.find((s) => s.status === '承認待ち');
}

export function getCurrentApprovalStepLabel(steps: ApprovalStep[]): string {
  const current = getCurrentApprovalStep(steps);
  if (!current) return '—';
  const emp = employees.find((e) => e.id === current.approverEmployeeId);
  return `${current.role}${emp ? `（${emp.name}）` : ''}`;
}

export function employeeName(id?: string): string {
  if (!id) return '—';
  return employees.find((e) => e.id === id)?.name ?? '—';
}

export function employeeRoleLine(id?: string): string {
  if (!id) return '';
  const e = employees.find((x) => x.id === id);
  if (!e) return '';
  return `${e.department} / ${e.role}`;
}

export function simulateApprove(steps: ApprovalStep[], comment?: string): ApprovalStep[] {
  const next = steps.map((s) => ({ ...s }));
  const idx = next.findIndex((s) => s.status === '承認待ち');
  if (idx < 0) return next;
  const now = new Date().toISOString();
  next[idx] = {
    ...next[idx],
    status: '完了',
    actedAt: now,
    comment: comment?.trim() || '承認しました',
  };
  const following = next.slice(idx + 1).find((s) => s.role !== '起票' && s.status === '未着手');
  if (following) {
    const fi = next.findIndex((s) => s.id === following.id);
    next[fi] = { ...next[fi], status: '承認待ち' };
  }
  return next;
}

export function simulateReject(steps: ApprovalStep[], reason: string): ApprovalStep[] {
  const next = steps.map((s) => ({ ...s }));
  const idx = next.findIndex((s) => s.status === '承認待ち');
  if (idx < 0) return next;
  const now = new Date().toISOString();
  next[idx] = {
    ...next[idx],
    status: '差し戻し',
    actedAt: now,
    comment: reason,
  };
  return next;
}

export function isApprovalComplete(steps: ApprovalStep[]): boolean {
  const approverSteps = steps.filter((s) => s.role !== '起票');
  return approverSteps.length > 0 && approverSteps.every((s) => s.status === '完了');
}

export function orderStatusFromSteps(steps: ApprovalStep[], currentStatus: import('../types/order').OrderStatus): import('../types/order').OrderStatus {
  if (currentStatus === '下書き' || currentStatus === '差し戻し') return currentStatus;
  if (steps.some((s) => s.status === '差し戻し')) return '差し戻し';
  if (isApprovalComplete(steps)) return '検収待ち';
  if (steps.some((s) => s.status === '承認待ち')) return '承認待ち';
  return currentStatus;
}

export function reorderStep(steps: ApprovalStep[], stepId: string, direction: 'up' | 'down'): ApprovalStep[] {
  const next = [...steps];
  const index = next.findIndex((s) => s.id === stepId);
  if (index < 0 || next[index].role === '起票') return next;
  const swapWith = direction === 'up' ? index - 1 : index + 1;
  if (swapWith <= 0 || swapWith >= next.length) return next;
  if (next[swapWith].role === '起票') return next;
  [next[index], next[swapWith]] = [next[swapWith], next[index]];
  return next;
}

export function removeApprovalStep(steps: ApprovalStep[], stepId: string): ApprovalStep[] {
  const target = steps.find((s) => s.id === stepId);
  if (!target || target.role === '起票') return steps;
  return steps.filter((s) => s.id !== stepId);
}

export function addApprovalStep(steps: ApprovalStep[], role: Exclude<ApprovalRole, '起票'>, employeeId: string): ApprovalStep[] {
  return [
    ...steps,
    {
      id: crypto.randomUUID(),
      role,
      status: '未着手',
      approverEmployeeId: employeeId,
    },
  ];
}