import type { PortalArticle, PortalArticleCategory } from '../types/portalArticle';

export const ALL_CATEGORIES_LABEL = 'すべて';

export const PORTAL_CATEGORIES: PortalArticleCategory[] = [
  '全社連絡',
  '人事',
  'IT',
  '食堂・福利厚生',
  '社内イベント',
  '安全衛生',
];

export function normalizeSearchQuery(raw: string): string {
  return raw.trim().normalize('NFKC').toLowerCase();
}

export function articleMatchesKeyword(article: PortalArticle, query: string): boolean {
  const q = normalizeSearchQuery(query);
  if (!q) return true;
  const hay = `${article.title}\n${article.body}`.normalize('NFKC').toLowerCase();
  return hay.includes(q);
}

export function filterArticles(
  articles: PortalArticle[],
  options: {
    category: PortalArticleCategory | typeof ALL_CATEGORIES_LABEL;
    keyword: string;
    unreadOnly: boolean;
    isRead: (id: string) => boolean;
  },
): PortalArticle[] {
  return articles.filter((article) => {
    if (options.category !== ALL_CATEGORIES_LABEL && article.category !== options.category) {
      return false;
    }
    if (!articleMatchesKeyword(article, options.keyword)) return false;
    if (options.unreadOnly && options.isRead(article.id)) return false;
    return true;
  });
}