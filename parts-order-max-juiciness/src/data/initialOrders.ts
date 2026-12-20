import type { PurchaseOrder } from '../types/order';
import { defaultApplicant } from './employees';
import { createSampleAttachment } from '../utils/samplePdf';
import { activatePendingApproval } from '../utils/approvalRoute';

function line(
  name: string,
  model: string,
  code: string,
  qty: number,
  unit: '個' | '本' | 'セット' | '箱' | 'm',
  price: number,
) {
  return {
    id: crypto.randomUUID(),
    partCode: code,
    name,
    modelNumber: model,
    quantity: qty,
    unit,
    unitPrice: price,
  };
}

const baseDate = '2026-12-10T09:00:00.000Z';
const update1 = '2026-12-12T14:30:00.000Z';
const update2 = '2026-12-15T11:00:00.000Z';
const update3 = '2026-12-17T16:45:00.000Z';

export function createInitialOrders(): PurchaseOrder[] {
  const applicant = defaultApplicant.id;

  const order1: PurchaseOrder = {
    id: 'ord-001',
    applicationNumber: 'PO-2026-0142',
    status: '下書き',
    orderType: '量産部品',
    title: 'ACサーボモータ・ドライバ一式（組立ラインA増設）',
    manufacturingOrderCode: 'MFG-2026-0842',
    supplierId: 'sup-001',
    supplierName: '北陸モーション工業株式会社',
    supplierIsFreeInput: false,
    deliveryLocation: '第1工場 組立ラインA',
    desiredDeliveryDate: '2027-01-20',
    backgroundNote: 'ライン増設に伴う駆動系の先行手配',
    lineItems: [
      line('ACサーボモータ 50W', 'TSM-AC50-B', 'MTR-AC50', 4, '個', 128000),
      line('サーボドライバ', 'TSD-50-EC', 'DRV-AC50', 4, '個', 89000),
    ],
    attachments: [createSampleAttachment('att-1a', '見積書_北陸モーション.pdf', '見積書', 'Sample Quote')],
    approvalSteps: [],
    ccEmployeeIds: ['emp-010'],
    createdAt: baseDate,
    updatedAt: update1,
  };

  const order2Steps = activatePendingApproval([
    {
      id: 'st-2-0',
      role: '起票',
      status: '完了',
      approverEmployeeId: applicant,
      actedAt: '2026-12-08T10:00:00.000Z',
      comment: '加工ライン向けシャフト類の発注申請',
    },
    {
      id: 'st-2-1',
      role: '課長',
      status: '完了',
      approverEmployeeId: 'emp-004',
      actedAt: '2026-12-09T15:20:00.000Z',
      comment: '仕様確認済み。承認します。',
    },
    {
      id: 'st-2-2',
      role: '部長',
      status: '承認待ち',
      approverEmployeeId: 'emp-005',
    },
  ]);

  const order2: PurchaseOrder = {
    id: 'ord-002',
    applicationNumber: 'PO-2026-0155',
    status: '承認待ち',
    orderType: '量産部品',
    title: 'SUS304 精密加工シャフト・ベアリング',
    manufacturingOrderCode: 'MFG-2026-0901',
    supplierId: 'sup-002',
    supplierName: '近畿精密シャフト製造有限会社',
    supplierIsFreeInput: false,
    deliveryLocation: '第2工場 加工ラインB',
    desiredDeliveryDate: '2027-02-05',
    backgroundNote: '年次保全計画に基づく交換部品',
    lineItems: [
      line('SUS304 精密シャフト', 'PS-S304-12x400', 'SFT-SUS304', 12, '本', 18500),
      line('深溝玉軸受', '6205-2RS', 'BRG-6205', 24, '個', 2100),
    ],
    attachments: [
      createSampleAttachment('att-2a', '見積書_近畿精密.pdf', '見積書', 'Quote KPS'),
      createSampleAttachment('att-2b', '図面_シャフト仕様.pdf', '図面・仕様書', 'Drawing'),
    ],
    approvalSteps: order2Steps,
    ccEmployeeIds: [],
    createdAt: '2026-12-08T09:30:00.000Z',
    updatedAt: update2,
  };

  const order3Steps = activatePendingApproval([
    {
      id: 'st-3-0',
      role: '起票',
      status: '完了',
      approverEmployeeId: 'emp-008',
      actedAt: '2026-12-11T08:45:00.000Z',
      comment: 'センサ予備品の緊急補充',
    },
    {
      id: 'st-3-1',
      role: '課長',
      status: '承認待ち',
      approverEmployeeId: 'emp-002',
    },
  ]);

  const order3: PurchaseOrder = {
    id: 'ord-003',
    applicationNumber: 'PO-2026-0168',
    status: '承認待ち',
    orderType: '保全・予備品',
    title: '光電センサ・近接スイッチ保全予備品',
    manufacturingOrderCode: 'MNT-2026-0412',
    supplierId: 'sup-003',
    supplierName: '東海センサテック株式会社',
    supplierIsFreeInput: false,
    deliveryLocation: '第1工場 保全課 倉庫',
    desiredDeliveryDate: '2026-12-28',
    backgroundNote: 'ライン停止リスク低減のため最低在庫を補充',
    lineItems: [
      line('光電センサ', 'E3Z-D62', 'SNS-PHO', 20, '個', 4200),
      line('近接スイッチ', 'E2E-X10ME1', 'SNS-PRX', 15, '個', 3800),
    ],
    attachments: [createSampleAttachment('att-3a', '見積書_東海センサ.pdf', '見積書', 'Quote TKS')],
    approvalSteps: order3Steps,
    ccEmployeeIds: ['emp-008'],
    createdAt: '2026-12-11T08:40:00.000Z',
    updatedAt: update3,
  };

  const order4: PurchaseOrder = {
    id: 'ord-004',
    applicationNumber: 'PO-2026-0130',
    status: '差し戻し',
    orderType: '量産部品',
    title: 'アルミ押出フレーム・安全柵部材',
    manufacturingOrderCode: 'MFG-2026-0775',
    supplierId: 'sup-004',
    supplierName: '南関東アルミ構材商事株式会社',
    supplierIsFreeInput: false,
    deliveryLocation: '第2工場 包装ラインC',
    desiredDeliveryDate: '2027-01-15',
    backgroundNote: '包装ライン安全柵改修',
    lineItems: [
      line('アルミ押出フレーム', 'AL-4040-2000', 'FRM-AL', 30, '本', 6800),
      line('安全柵パネル', 'SGP-1200-1800', 'SG-PNL', 8, '個', 22000),
    ],
    attachments: [createSampleAttachment('att-4a', '見積書_南関東アルミ.pdf', '見積書', 'Quote MKA')],
    approvalSteps: [
      {
        id: 'st-4-0',
        role: '起票',
        status: '完了',
        approverEmployeeId: applicant,
        actedAt: '2026-12-05T13:00:00.000Z',
      },
      {
        id: 'st-4-1',
        role: '課長',
        status: '差し戻し',
        approverEmployeeId: 'emp-004',
        actedAt: '2026-12-06T10:15:00.000Z',
        comment: '安全柵の図面番号を明記し、設置位置図を添付してください。',
      },
    ],
    ccEmployeeIds: [],
    rejectionReason: '安全柵の図面番号を明記し、設置位置図を添付してください。',
    createdAt: '2026-12-05T12:50:00.000Z',
    updatedAt: '2026-12-06T10:15:00.000Z',
  };

  const order5: PurchaseOrder = {
    id: 'ord-005',
    applicationNumber: 'PO-2026-0118',
    status: '検収待ち',
    orderType: '量産部品',
    title: 'ボールねじユニット・リニアガイド',
    manufacturingOrderCode: 'MFG-2026-0650',
    supplierId: 'sup-005',
    supplierName: '信州リニア部品販売株式会社',
    supplierIsFreeInput: false,
    deliveryLocation: '第1工場 精密加工セル',
    desiredDeliveryDate: '2026-11-30',
    backgroundNote: '加工セル精度改善プロジェクト',
    lineItems: [
      line('ボールねじユニット', 'BNKU-1605-450', 'LNR-BS', 6, 'セット', 42000),
      line('リニアガイド', 'HSR25A-600', 'LNR-GD', 6, 'セット', 28500),
    ],
    attachments: [
      createSampleAttachment('att-5a', '見積書_信州リニア.pdf', '見積書', 'Quote SLP'),
      createSampleAttachment('att-5b', '相見積書_B社.pdf', '相見積書', 'Alt Quote'),
      createSampleAttachment('att-5c', '図面_リニア構成.pdf', '図面・仕様書', 'Assy Drawing'),
    ],
    approvalSteps: [
      { id: 'st-5-0', role: '起票', status: '完了', approverEmployeeId: applicant, actedAt: '2026-11-18T09:00:00.000Z' },
      { id: 'st-5-1', role: '課長', status: '完了', approverEmployeeId: 'emp-002', actedAt: '2026-11-19T11:00:00.000Z', comment: '承認' },
      { id: 'st-5-2', role: '部長', status: '完了', approverEmployeeId: 'emp-003', actedAt: '2026-11-20T14:00:00.000Z', comment: '承認' },
      { id: 'st-5-3', role: '購買部', status: '完了', approverEmployeeId: 'emp-006', actedAt: '2026-11-21T10:30:00.000Z', comment: '発注手続き完了' },
      { id: 'st-5-4', role: '役員', status: '完了', approverEmployeeId: 'emp-007', actedAt: '2026-11-22T09:15:00.000Z', comment: '承認' },
    ],
    ccEmployeeIds: ['emp-010'],
    createdAt: '2026-11-18T08:55:00.000Z',
    updatedAt: '2026-12-18T09:00:00.000Z',
  };

  const order6: PurchaseOrder = {
    id: 'ord-006',
    applicationNumber: 'PO-2026-0099',
    status: '承認済・発注済',
    orderType: '試作部品',
    title: '耐熱シリコンガスケット試作ロット',
    manufacturingOrderCode: 'DEV-2026-0033',
    supplierId: 'sup-006',
    supplierName: '三河シーリング素材研究所',
    supplierIsFreeInput: false,
    deliveryLocation: '開発試作工場',
    desiredDeliveryDate: '2026-10-25',
    backgroundNote: '新規装置の耐熱試験用試作ロット',
    lineItems: [line('耐熱シリコンガスケット', 'SG-HR-3T-試作', 'GSK-SI', 5, '箱', 9500)],
    attachments: [
      createSampleAttachment('att-6a', '見積書_三河シーリング.pdf', '見積書', 'Quote MSG'),
      createSampleAttachment('att-6b', '試作仕様書.pdf', '図面・仕様書', 'Spec'),
    ],
    approvalSteps: [
      { id: 'st-6-0', role: '起票', status: '完了', approverEmployeeId: 'emp-009', actedAt: '2026-10-10T10:00:00.000Z' },
      { id: 'st-6-1', role: '課長', status: '完了', approverEmployeeId: 'emp-002', actedAt: '2026-10-11T13:00:00.000Z', comment: '試作用途のため承認' },
    ],
    ccEmployeeIds: ['emp-009'],
    createdAt: '2026-10-10T09:50:00.000Z',
    updatedAt: '2026-10-15T14:00:00.000Z',
  };
  order6.inspection = {
    result: '合格',
    inspectedAt: '2026-10-15T14:00:00.000Z',
    inspectorEmployeeId: 'emp-010',
    comment: '試作ロット、仕様・外観ともに問題なし。',
    lineResults: order6.lineItems.map((item) => ({
      lineItemId: item.id,
      receivedQuantity: item.quantity,
      passed: true,
      note: '',
    })),
  };

  return [order1, order2, order3, order4, order5, order6];
}