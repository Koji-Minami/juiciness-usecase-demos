export interface PortalAppShortcut {
  id: string;
  label: string;
  description: string;
}

/** トップの社内アプリショートカット（押下時はデモ未実装ダイアログ） */
export const portalAppShortcuts: PortalAppShortcut[] = [
  { id: 'attendance', label: '勤怠管理', description: '出退勤・休暇の申請・確認' },
  { id: 'expense', label: '経費精算', description: '交通費・接待費の申請' },
  { id: 'meeting-room', label: '会議室予約', description: '本社・各工場の会議室' },
  { id: 'parts-order', label: '部品発注', description: '製造用部品の購買申請' },
  { id: 'year-end-tax', label: '年末調整', description: '控除申告・書類提出' },
  { id: 'helpdesk', label: 'ヘルプデスク', description: 'IT・社内システムの問い合わせ' },
  { id: 'payslip', label: '給与明細', description: '給与・手当の明細照会' },
  { id: 'hr-request', label: '人事申請', description: '住所変更・各種届出' },
];