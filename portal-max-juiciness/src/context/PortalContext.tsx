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
  markArticleRead,
  resetPersistedState,
  type PortalPersistedState,
} from '../utils/storage';

interface PortalContextValue {
  articles: PortalArticle[];
  persisted: PortalPersistedState;
  openArticle: (id: string) => void;
  resetDemoData: () => void;
  getArticle: (id: string) => PortalArticle | undefined;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PortalPersistedState>(() => loadPersistedState());
  const articles = initialPortalArticles;

  const openArticle = useCallback((id: string) => {
    setPersisted((prev) => markArticleRead(prev, id));
  }, []);

  const resetDemoData = useCallback(() => {
    setPersisted(resetPersistedState());
  }, []);

  const getArticle = useCallback((id: string) => articles.find((a) => a.id === id), [articles]);

  const value = useMemo(
    () => ({ articles, persisted, openArticle, resetDemoData, getArticle }),
    [articles, persisted, openArticle, resetDemoData, getArticle],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}