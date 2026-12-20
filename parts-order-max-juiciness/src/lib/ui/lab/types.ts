export type AntiPatternCategory =
  | '待ち時間'
  | '報酬のインフレ'
  | '注意の競合'
  | '意味の曖昧化'
  | '重みの均一化'
  | '状態の誤読'
  | 'アクセシビリティの侵害'
  | 'レイアウトの不安定さ';

export type ToastKind = 'success' | 'info' | 'warning';

export type SpecimenLabel = {
  category: AntiPatternCategory;
  name: string;
  harm: string;
};

export const WAIT_MS = {
  listFlight: 340,
  listLock: 860,
  back: 860,
  action: 800,
  wizard: 400,
  spinnerMin: 800,
} as const;
