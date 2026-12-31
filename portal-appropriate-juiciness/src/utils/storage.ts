import { initialPortalArticles } from '../data/initialPortalArticles';
import type { PortalArticle } from '../types/portalArticle';

export const STORAGE_KEY = 'toyoseiki-portal-demo-appropriate';

export interface PortalPersistedState {
  /** ユーザーが開いて既読になった記事 ID */
  readArticleIds: string[];
  /** 詳細表示で加算した閲覧数（初期 viewCount に加算） */
  extraViewCounts: Record<string, number>;
}

function defaultReadIds(): string[] {
  return initialPortalArticles.filter((a) => a.initiallyRead).map((a) => a.id);
}

export function defaultPersistedState(): PortalPersistedState {
  return {
    readArticleIds: defaultReadIds(),
    extraViewCounts: {},
  };
}

export function loadPersistedState(): PortalPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPersistedState();
    const parsed = JSON.parse(raw) as PortalPersistedState;
    if (!parsed || !Array.isArray(parsed.readArticleIds)) return defaultPersistedState();
    return {
      readArticleIds: parsed.readArticleIds,
      extraViewCounts: parsed.extraViewCounts ?? {},
    };
  } catch {
    return defaultPersistedState();
  }
}

export function savePersistedState(state: PortalPersistedState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetPersistedState(): PortalPersistedState {
  const initial = defaultPersistedState();
  savePersistedState(initial);
  return initial;
}

export function mergeArticlesWithState(
  articles: PortalArticle[],
  state: PortalPersistedState,
): PortalArticle[] {
  return articles.map((article) => {
    const extra = state.extraViewCounts[article.id] ?? 0;
    return extra === 0 ? article : { ...article, viewCount: article.viewCount + extra };
  });
}