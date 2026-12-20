export type OrderStatus = '下書き' | '承認待ち' | '差し戻し' | '検収待ち' | '承認済・発注済';

export type InspectionResult = '合格' | '一部不良' | '不合格';

export interface InspectionLineResult {
  lineItemId: string;
  receivedQuantity: number;
  passed: boolean;
  note: string;
}

export interface InspectionInfo {
  result: InspectionResult;
  inspectedAt: string;
  inspectorEmployeeId: string;
  comment: string;
  lineResults: InspectionLineResult[];
}

export type OrderType = '量産部品' | '試作部品' | '保全・予備品';

export type LineItemUnit = '個' | '本' | 'セット' | '箱' | 'm';

export type AttachmentCategory = '見積書' | '相見積書' | '図面・仕様書' | 'その他';

export type ApprovalRole = '起票' | '課長' | '部長' | '購買部' | '役員';

export type ApprovalStepStatus = '完了' | '承認待ち' | '差し戻し' | '未着手';

export interface LineItem {
  id: string;
  partCode: string;
  name: string;
  modelNumber: string;
  quantity: number;
  unit: LineItemUnit;
  unitPrice: number;
}

export interface Attachment {
  id: string;
  fileName: string;
  sizeBytes: number;
  category: AttachmentCategory;
  mimeType: string;
  /** デモ用プレビュー（サンプルPDF・ユーザー添付） */
  previewContent?: string;
}

export interface ApprovalStep {
  id: string;
  role: ApprovalRole;
  status: ApprovalStepStatus;
  approverEmployeeId?: string;
  actedAt?: string;
  comment?: string;
}

export interface PurchaseOrder {
  id: string;
  applicationNumber: string;
  status: OrderStatus;
  orderType: OrderType;
  title: string;
  manufacturingOrderCode: string;
  supplierId: string;
  supplierName: string;
  supplierIsFreeInput: boolean;
  deliveryLocation: string;
  desiredDeliveryDate: string;
  backgroundNote: string;
  lineItems: LineItem[];
  attachments: Attachment[];
  approvalSteps: ApprovalStep[];
  ccEmployeeIds: string[];
  rejectionReason?: string;
  /** 検収完了時に記録（検収待ちの間は未設定） */
  inspection?: InspectionInfo;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDraft {
  orderType: OrderType;
  title: string;
  manufacturingOrderCode: string;
  supplierId: string;
  supplierName: string;
  supplierIsFreeInput: boolean;
  deliveryLocation: string;
  desiredDeliveryDate: string;
  backgroundNote: string;
  lineItems: LineItem[];
  attachments: Attachment[];
  approvalSteps: ApprovalStep[];
  ccEmployeeIds: string[];
}

export const TAX_RATE = 0.1;

export const STATUS_FILTER_TABS: Array<{ key: OrderStatus | 'すべて'; label: string }> = [
  { key: 'すべて', label: 'すべて' },
  { key: '下書き', label: '下書き' },
  { key: '承認待ち', label: '承認待ち' },
  { key: '差し戻し', label: '差し戻し' },
  { key: '検収待ち', label: '検収待ち' },
  { key: '承認済・発注済', label: '承認済・発注済' },
];