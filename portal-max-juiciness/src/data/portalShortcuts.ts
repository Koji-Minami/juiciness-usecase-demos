export interface PortalShortcut {
  id: string;
  label: string;
  description: string;
  icon: string;
}

export const portalShortcuts: PortalShortcut[] = [
  { id: 'attendance', label: '勤怠管理', description: '打刻・残業申請', icon: '⏱' },
  { id: 'expense', label: '経費精算', description: '交通費・接待費', icon: '💴' },
  { id: 'meeting-room', label: '会議室予約', description: '本社・各工場', icon: '📅' },
  { id: 'parts-order', label: '部品発注', description: '購買ワークフロー', icon: '⚙' },
  { id: 'year-end-tax', label: '年末調整', description: '2026年分申告', icon: '📋' },
  { id: 'helpdesk', label: 'ヘルプデスク', description: 'IT問い合わせ', icon: '🎧' },
  { id: 'directory', label: '社内電話帳', description: '部署・内線検索', icon: '📒' },
  { id: 'cafeteria', label: '食堂メニュー', description: '献立・弁当予約', icon: '🍱' },
];