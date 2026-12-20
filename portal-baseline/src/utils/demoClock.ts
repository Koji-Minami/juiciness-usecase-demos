/** デモ上の「今日」（記事の鮮度表示・検索の基準日） */
export const DEMO_TODAY_ISO = '2026-12-21';

export function parseIsoDateOnly(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetweenPublishedAndDemoToday(publishedAt: string): number {
  const pub = parseIsoDateOnly(publishedAt);
  const today = parseIsoDateOnly(DEMO_TODAY_ISO);
  const ms = today.getTime() - pub.getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
}

export function formatFreshnessLabel(publishedAt: string): string {
  const diff = daysBetweenPublishedAndDemoToday(publishedAt);
  if (diff <= 0) return '今日';
  if (diff === 1) return '昨日';
  if (diff <= 7) return '先週';
  if (diff <= 60) return '先月';
  return '半年前';
}

export function formatPublishedDate(publishedAt: string): string {
  const d = parseIsoDateOnly(publishedAt);
  const w = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
  return `${publishedAt.replaceAll('-', '/')}（${w}）`;
}