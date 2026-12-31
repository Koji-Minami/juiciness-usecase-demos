import { useMemo } from 'react';
import { AppShortcutGrid } from '../components/home/AppShortcutGrid';
import { CompactNewsSection } from '../components/home/CompactNewsSection';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { usePortal } from '../context/PortalContext';

export function PortalHomePage() {
  const { articles } = usePortal();

  const articlesById = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);

  return (
    <div data-testid="article-list-page">
      <header className="mb-4">
        <h1 className="text-xl font-semibold text-slate-900">トップページ</h1>
        <p className="mt-1 text-sm text-slate-600">
          東洋精機製作所の社内ポータルへようこそ。注目情報・業務アプリ・お知らせ一覧をこちらからどうぞ。
        </p>
      </header>

      <HeroCarousel articlesById={articlesById} />

      <AppShortcutGrid />

      <CompactNewsSection />
    </div>
  );
}
