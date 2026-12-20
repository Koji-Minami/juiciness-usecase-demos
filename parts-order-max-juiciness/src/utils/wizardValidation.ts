import type { Attachment, LineItem, OrderDraft } from '../types/order';
import { calculateTotals } from './totals';

export function validateStep1(draft: OrderDraft): string | null {
  if (!draft.title.trim()) return '件名を入力してください。';
  if (!draft.manufacturingOrderCode.trim()) return '製造指図番号 / 案件コードを入力してください。';
  if (!draft.supplierName.trim()) return '仕入先を選択または入力してください。';
  if (!draft.deliveryLocation.trim()) return '納品先工場・ラインを入力してください。';
  if (!draft.desiredDeliveryDate) return '希望納期を選択してください。';
  return null;
}

export function validateStep2(lineItems: LineItem[]): string | null {
  if (lineItems.length === 0) return '部品明細を1行以上追加してください。';
  for (const row of lineItems) {
    if (!row.name.trim()) return '品名は必須です。';
    if (!(row.quantity > 0)) return '数量は1以上の正の数を入力してください。';
    if (row.unitPrice < 0) return '単価は0以上で入力してください。';
  }
  return null;
}

export function validateStep3(attachments: Attachment[], subtotalExTax: number): string | null {
  const hasQuote = attachments.some((a) => a.category === '見積書');
  if (!hasQuote) return '見積書を1件以上添付してください。';
  if (subtotalExTax >= 500_000) {
    const hasCompetitive = attachments.some((a) => a.category === '相見積書');
    if (!hasCompetitive) return '税抜50万円以上のため、相見積書を1件以上添付してください。';
  }
  return null;
}

export function validateStep4(steps: OrderDraft['approvalSteps']): string | null {
  const approvers = steps.filter((s) => s.role !== '起票');
  if (approvers.length === 0) return '承認ルートに1段階以上の承認者を設定してください。';
  if (approvers.some((s) => !s.approverEmployeeId)) return 'すべての承認ステップに承認者を設定してください。';
  return null;
}

export function draftTotals(draft: OrderDraft) {
  return calculateTotals(draft.lineItems);
}