import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { initialPortalArticles } from '../data/initialPortalArticles';
import type { PortalArticle } from '../types/portalArticle';
import {
  loadPersistedState,
  mergeArticlesWithState,
  resetPersistedState,
  savePersistedState,
  type PortalPersistedState,
} from '../utils/storage';

interface PortalContextValue {
  articles: PortalArticle[];
  isRead: (id: string) => boolean;
  unreadCount: number;
  markRead: (id: string) => void;
  recordArticleView: (id: string) => void;
  resetDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PortalPersistedState>(() => loadPersistedState());

  const articles = useMemo(
    () => mergeArticlesWithState(initialPortalArticles, persisted),
    [persisted],
  );

  const readSet = useMemo(() => new Set(persisted.readArticleIds), [persisted.readArticleIds]);

  const isRead = useCallback((id: string) => readSet.has(id), [readSet]);

  const unreadCount = useMemo(
    () => articles.filter((a) => !readSet.has(a.id)).length,
    [articles, readSet],
  );

  const markRead = useCallback((id: string) => {
    setPersisted((prev) => {
      if (prev.readArticleIds.includes(id)) return prev;
      const next: PortalPersistedState = {
        ...prev,
        readArticleIds: [...prev.readArticleIds, id],
      };
      savePersistedState(next);
      return next;
    });
  }, []);

  const recordArticleView = useCallback((id: string) => {
    setPersisted((prev) => {
      const extra = (prev.extraViewCounts[id] ?? 0) + 1;
      const next: PortalPersistedState = {
        ...prev,
        extraViewCounts: { ...prev.extraViewCounts, [id]: extra },
      };
      savePersistedState(next);
      return next;
    });
  }, []);

  const resetDemoData = useCallback(() => {
    const initial = resetPersistedState();
    setPersisted(initial);
  }, []);

  const value = useMemo(
    () => ({
      articles,
      isRead,
      unreadCount,
      markRead,
      recordArticleView,
      resetDemoData,
    }),
    [articles, isRead, unreadCount, markRead, recordArticleView, resetDemoData],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}