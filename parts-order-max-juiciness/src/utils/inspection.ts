import type { InspectionInfo, InspectionLineResult, InspectionResult, PurchaseOrder } from '../types/order';

export interface InspectionDraft {
  result: InspectionResult;
  comment: string;
  inspectorEmployeeId: string;
  lineResults: InspectionLineResult[];
}

export function buildInspectionDraft(order: PurchaseOrder): InspectionDraft {
  return {
    result: '合格',
    comment: '',
    inspectorEmployeeId: 'emp-010',
    lineResults: order.lineItems.map((item) => ({
      lineItemId: item.id,
      receivedQuantity: item.quantity,
      passed: true,
      note: '',
    })),
  };
}

export function validateInspectionDraft(draft: InspectionDraft, order: PurchaseOrder): string | null {
  if (!draft.inspectorEmployeeId) return '検収担当者を選択してください。';
  for (const row of draft.lineResults) {
    const item = order.lineItems.find((l) => l.id === row.lineItemId);
    if (!item) continue;
    if (row.receivedQuantity < 0) return '受入数量は0以上で入力してください。';
    if (row.receivedQuantity > item.quantity) return `${item.name}の受入数量が発注数量を超えています。`;
  }
  if (draft.result === '不合格' && !draft.comment.trim()) {
    return '不合格の場合は検収コメント（理由）を入力してください。';
  }
  return null;
}

export function applyInspectionAcceptance(order: PurchaseOrder, draft: InspectionDraft): PurchaseOrder {
  const now = new Date().toISOString();
  const inspection: InspectionInfo = {
    result: draft.result,
    inspectedAt: now,
    inspectorEmployeeId: draft.inspectorEmployeeId,
    comment: draft.comment.trim() || (draft.result === '合格' ? '検収完了' : ''),
    lineResults: draft.lineResults,
  };
  return {
    ...order,
    status: '承認済・発注済',
    inspection,
    updatedAt: now,
  };
}

export function applyInspectionRejection(order: PurchaseOrder, draft: InspectionDraft): PurchaseOrder {
  const now = new Date().toISOString();
  const reason = draft.comment.trim() || '検収不合格のため差し戻し';
  return {
    ...order,
    status: '差し戻し',
    rejectionReason: `【検収差戻】${reason}`,
    inspection: {
      result: '不合格',
      inspectedAt: now,
      inspectorEmployeeId: draft.inspectorEmployeeId,
      comment: reason,
      lineResults: draft.lineResults,
    },
    updatedAt: now,
  };
}