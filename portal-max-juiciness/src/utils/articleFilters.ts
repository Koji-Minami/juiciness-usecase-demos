import type { PortalArticle, PortalArticleCategory } from '../types/portalArticle';
import { isArticleRead, type PortalPersistedState } from './storage';

export const ALL_CATEGORIES_LABEL = 'すべて' as const;

export const PORTAL_CATEGORIES: PortalArticleCategory[] = [
  '全社連絡',
  '人事',
  'IT',
  '食堂・福利厚生',
  '社内イベント',
  '安全衛生',
];

export function filterArticles(
  articles: PortalArticle[],
  persisted: PortalPersistedState,
  options: {
    category: PortalArticleCategory | typeof ALL_CATEGORIES_LABEL;
    keyword: string;
    unreadOnly: boolean;
  },
): PortalArticle[] {
  const kw = options.keyword.trim().toLowerCase();
  return articles.filter((article) => {
    if (options.category !== ALL_CATEGORIES_LABEL && article.category !== options.category) return false;
    if (options.unreadOnly && isArticleRead(persisted, article)) return false;
    if (kw) {
      const hay = `${article.title}\n${article.body}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

export function countUnread(articles: PortalArticle[], persisted: PortalPersistedState): number {
  return articles.filter((a) => !isArticleRead(persisted, a)).length;
}