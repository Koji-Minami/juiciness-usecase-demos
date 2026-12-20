import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArticleListCard } from '../components/articles/ArticleListCard';
import { JuicyCategoryChip } from '../components/articles/JuicyCategoryChip';
import { JuicyButton } from '../lib/ui/JuicyButton';
import { JuicyPanel } from '../lib/ui/JuicyCard';
import { usePortal } from '../context/PortalContext';
import {
  filterArticles,
  PORTAL_CATEGORIES,
  countUnread,
} from '../utils/articleFilters';
import type { PortalArticleCategory } from '../types/portalArticle';
import { isArticleRead } from '../utils/storage';
import { burstPortalSparkle } from '../lib/ui/confetti';

export function ArticleListPage() {
  const { articles, persisted } = usePortal();
  const [category, setCategory] = useState<PortalArticleCategory | 'すべて'>('すべて');
  const [keyword, setKeyword] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const filtered = useMemo(
    () => filterArticles(articles, persisted, { category, keyword, unreadOnly }),
    [articles, persisted, category, keyword, unreadOnly],
  );

  const unreadTotal = countUnread(articles, persisted);

  const runSearch = () => {
    burstPortalSparkle();
  };

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ scale: 0.96 }}
        animate={{ scale: 1 }}
        className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-100 via-white to-sky-100 p-4 shadow-inner"
      >
        <p className="text-sm font-semibold text-violet-900">いま注目のお知らせがいっぱい！</p>
        <motion.p
          className="text-xs text-slate-600"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          カテゴリ・キーワード・未読で絞り込めます（演出は全部同じテンションです）
        </motion.p>
      </motion.div>

      <JuicyPanel className="space-y-4">
        <div className="flex flex-wrap items-center gap-2" data-testid="category-filters">
          <JuicyCategoryChip
            category="すべて"
            active={category === 'すべて'}
            onClick={() => setCategory('すべて')}
            testId="category-all"
          />
          {PORTAL_CATEGORIES.map((c) => (
            <JuicyCategoryChip
              key={c}
              category={c}
              active={category === c}
              onClick={() => setCategory(c)}
              testId={`category-${c}`}
            />
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">キーワード検索（タイトル・本文）</span>
            <motion.input
              data-testid="search-input"
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch();
              }}
              whileFocus={{ scale: 1.02, boxShadow: '0 0 0 3px rgb(167 139 250 / 0.45)' }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm"
              placeholder="例：年末調整、健康診断"
            />
          </label>
          <JuicyButton variant="primary" data-testid="search-submit" onClick={runSearch}>
            検索する
          </JuicyButton>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800">
          <motion.input
            data-testid="unread-only-toggle"
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            whileTap={{ scale: 1.2 }}
            className="h-4 w-4 rounded border-slate-400"
          />
          未読のみ表示
          <span className="text-xs text-slate-500">（全社で未読 {unreadTotal} 件）</span>
        </label>
      </JuicyPanel>

      <p className="text-sm text-slate-600" data-testid="result-count">
        {filtered.length} 件表示
      </p>

      <ul className="space-y-4" data-testid="article-list">
        {filtered.map((article) => {
          const originalIndex = articles.findIndex((a) => a.id === article.id);
          return (
            <ArticleListCard
              key={article.id}
              article={article}
              index={originalIndex}
              unread={!isArticleRead(persisted, article)}
            />
          );
        })}
      </ul>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-slate-500" data-testid="empty-state">
          該当するお知らせはありません。
        </p>
      )}
    </div>
  );
}