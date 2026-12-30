import { dictionaries, type Locale, type MessageKey } from './messages';

export const LOCALE_STORAGE_KEY = 'toyoseiki-parts-order-locale-appropriate';

export function detectSystemLocale(): Locale {
  const primary = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
  return primary.startsWith('ja') ? 'ja' : 'en';
}

export function readStoredLocale(): Locale | null {
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
    return raw === 'ja' || raw === 'en' ? raw : null;
  } catch {
    return null;
  }
}

export function writeStoredLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* ignore quota / private mode */
  }
}

export function resolveInitialLocale(): Locale {
  return readStoredLocale() ?? detectSystemLocale();
}

export function translate(locale: Locale, key: MessageKey, vars?: Record<string, string | number>): string {
  let text = dictionaries[locale][key] ?? dictionaries.ja[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

export function labelDomain(locale: Locale, value: string): string {
  const prefixes = ['status', 'stepStatus', 'orderType', 'unit', 'attach', 'role', 'inspect', 'delivery'] as const;
  for (const prefix of prefixes) {
    const key = `${prefix}.${value}` as MessageKey;
    if (key in dictionaries.ja) return translate(locale, key);
  }
  return value;
}

const UTIL_MESSAGES: Record<string, MessageKey> = {
  '件名を入力してください。': 'valid.title',
  '製造指図番号 / 案件コードを入力してください。': 'valid.mfg',
  '仕入先を選択または入力してください。': 'valid.supplier',
  '納品先工場・ラインを入力してください。': 'valid.delivery',
  '希望納期を選択してください。': 'valid.due',
  '部品明細を1行以上追加してください。': 'valid.lines',
  '品名は必須です。': 'valid.lineName',
  '数量は1以上の正の数を入力してください。': 'valid.qty',
  '単価は0以上で入力してください。': 'valid.price',
  '見積書を1件以上添付してください。': 'valid.quote',
  '税抜50万円以上のため、相見積書を1件以上添付してください。': 'valid.competitive',
  '承認ルートに1段階以上の承認者を設定してください。': 'valid.route',
  'すべての承認ステップに承認者を設定してください。': 'valid.approver',
  '検収担当者を選択してください。': 'valid.inspector',
  '受入数量は0以上で入力してください。': 'valid.receivedMin',
  '不合格の場合は検収コメント（理由）を入力してください。': 'valid.failComment',
};

export function translateUtilMessage(locale: Locale, message: string): string {
  const key = UTIL_MESSAGES[message];
  if (key) return translate(locale, key);
  const received = message.match(/^(.+)の受入数量が発注数量を超えています。$/);
  if (received) return translate(locale, 'valid.receivedMax', { name: received[1] });
  return displayStoredText(locale, message);
}

export function displayStoredText(locale: Locale, text: string): string {
  if (text === '発注申請を起票しました') return translate(locale, 'stored.drafted');
  if (text === '承認しました') return translate(locale, 'stored.approved');
  if (text === '検収完了') return translate(locale, 'stored.inspected');
  if (text === '検収不合格のため差し戻し') return translate(locale, 'stored.inspectReject');
  if (text.startsWith('【検収差戻】')) {
    return `${translate(locale, 'stored.inspectRejectPrefix')}${displayStoredText(locale, text.slice('【検収差戻】'.length))}`;
  }
  return text;
}

export function intlTag(locale: Locale): string {
  return locale === 'ja' ? 'ja-JP' : 'en-US';
}

export function formatRoleWithName(locale: Locale, role: string, name?: string): string {
  const roleLabel = labelDomain(locale, role);
  if (!name || name === '—') return roleLabel;
  return locale === 'ja' ? `${roleLabel}（${name}）` : `${roleLabel} (${name})`;
}
