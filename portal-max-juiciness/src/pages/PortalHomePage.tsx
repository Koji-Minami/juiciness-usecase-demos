import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DemoNotImplementedModal } from '../components/home/DemoNotImplementedModal';
import { JuicyAppShortcuts } from '../components/home/JuicyAppShortcuts';
import { JuicyHeroCarousel } from '../components/home/JuicyHeroCarousel';
import { ShortcutCutIn } from '../components/home/ShortcutCutIn';
import { JuicyNewsRow } from '../components/home/JuicyNewsRow';
import { JuicyPanel } from '../lib/ui/JuicyCard';
import { usePortal } from '../context/PortalContext';
import {
  ALL_CATEGORIES_LABEL,
  filterArticles,
  PORTAL_CATEGORIES,
  countUnread,
} from '../utils/articleFilters';
import type { PortalArticleCategory } from '../types/portalArticle';
import { isArticleRead } from '../utils/storage';

export function PortalHomePage() {
  const { articles, persisted } = usePortal();
  const [category, setCategory] = useState<PortalArticleCategory | typeof ALL_CATEGORIES_LABEL>(
    ALL_CATEGORIES_LABEL,
  );
  const [keyword, setKeyword] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [shortcutModal, setShortcutModal] = useState<string | null>(null);
  const [cutInLabel, setCutInLabel] = useState<string | null>(null);

  const openShortcut = (label: string) => {
    if (cutInLabel || shortcutModal) return;
    setCutInLabel(label);
    window.setTimeout(() => {
      setCutInLabel(null);
      setShortcutModal(label);
    }, 900);
  };

  const filtered = useMemo(
    () => filterArticles(articles, persisted, { category, keyword, unreadOnly }),
    [articles, persisted, category, keyword, unreadOnly],
  );

  const unreadTotal = countUnread(articles, persisted);

  return (
    <div className="space-y-8" data-testid="article-list-page">
      <JuicyHeroCarousel articles={articles} />

      <JuicyAppShortcuts onShortcutClick={openShortcut} />

      <section data-testid="news-list-section" className="space-y-4">
        <header>
          <h2 className="text-xl font-bold text-slate-900">お知らせ一覧</h2>
          <p className="mt-1 text-sm text-slate-600">
            日付・カテゴリ・タイトルで掲示情報を確認できます（装飾は全部盛りです）。
          </p>
        </header>

        <JuicyPanel className="space-y-4" data-testid="article-filters">
          <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">キーワード（タイトル・本文）</span>
              <motion.input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                data-testid="filter-keyword"
                whileFocus={{ scale: 1.02 }}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm"
                placeholder="例：年末調整、健康診断"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-slate-700">カテゴリ</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  data-testid="filter-category"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm shadow-sm"
                >
                  <option value={ALL_CATEGORIES_LABEL}>{ALL_CATEGORIES_LABEL}</option>
                  {PORTAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col justify-end gap-2 text-sm">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={unreadOnly}
                    onChange={(e) => setUnreadOnly(e.target.checked)}
                    data-testid="filter-unread-only"
                    className="h-4 w-4"
                  />
                  <span className="font-medium text-slate-800">未読のみ表示</span>
                  <span className="tabular-nums text-slate-600" data-testid="list-unread-count">
                    （未読 {unreadTotal} 件）
                  </span>
                </label>
              </div>
            </div>
          </form>
        </JuicyPanel>

        <p className="text-sm text-slate-600" data-testid="result-count">
          {filtered.length} 件を表示
        </p>

        <ul
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md ring-2 ring-violet-300/30"
          data-testid="article-list"
        >
          {filtered.map((article) => {
            const originalIndex = articles.findIndex((a) => a.id === article.id);
            const read = isArticleRead(persisted, article);
            return (
              <JuicyNewsRow key={article.id} article={article} index={originalIndex} read={read} />
            );
          })}
          {filtered.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-slate-500" data-testid="empty-state">
              該当するお知らせはありません。
            </li>
          )}
        </ul>
      </section>

      <AnimatePresence>
        {cutInLabel && <ShortcutCutIn key="cut-in" appLabel={cutInLabel} />}
      </AnimatePresence>

      {shortcutModal && (
        <DemoNotImplementedModal appLabel={shortcutModal} onClose={() => setShortcutModal(null)} />
      )}
    </div>
  );
}