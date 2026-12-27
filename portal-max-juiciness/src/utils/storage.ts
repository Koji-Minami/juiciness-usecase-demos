import { initialPortalArticles } from '../data/initialPortalArticles';
import type { PortalArticle } from '../types/portalArticle';

export const STORAGE_KEY = 'toyoseiki-portal-demo-max';

export interface PortalPersistedState {
  readById: Record<string, boolean>;
}

function defaultState(): PortalPersistedState {
  const readById: Record<string, boolean> = {};
  for (const a of initialPortalArticles) {
    readById[a.id] = a.initiallyRead;
  }
  return { readById };
}

export function loadPersistedState(): PortalPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as PortalPersistedState;
    if (!parsed || typeof parsed.readById !== 'object') return defaultState();
    const readById = { ...defaultState().readById, ...parsed.readById };
    return { readById };
  } catch {
    return defaultState();
  }
}

export function savePersistedState(state: PortalPersistedState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetPersistedState(): PortalPersistedState {
  const initial = defaultState();
  savePersistedState(initial);
  return initial;
}

export function isArticleRead(state: PortalPersistedState, article: PortalArticle): boolean {
  return state.readById[article.id] ?? article.initiallyRead;
}

export function markArticleRead(state: PortalPersistedState, articleId: string): PortalPersistedState {
  const next = { readById: { ...state.readById, [articleId]: true } };
  savePersistedState(next);
  return next;
}