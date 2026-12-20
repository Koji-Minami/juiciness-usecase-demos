import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ImportanceBadge } from '../components/articles/ImportanceBadge';
import { UrgentNoticeBanner } from '../components/articles/UrgentNoticeBanner';
import { usePortal } from '../context/PortalContext';
import {
  ALL_CATEGORIES_LABEL,
  filterArticles,
  PORTAL_CATEGORIES,
} from '../utils/articleSearch';
import { formatFreshnessLabel, formatPublishedDate } from '../utils/demoClock';

export function ArticleListPage() {
  const { articles, isRead, unreadCount } = usePortal();
  const [category, setCategory] = useState<typeof ALL_CATEGORIES_LABEL | (typeof PORTAL_CATEGORIES)[number]>(
    ALL_CATEGORIES_LABEL,
  );
  const [keyword, setKeyword] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const filtered = useMemo(
    () => filterArticles(articles, { category, keyword, unreadOnly, isRead }),
    [articles, category, keyword, unreadOnly, isRead],
  );

  const urgentUnread = useMemo(
    () => articles.find((a) => a.importance === '緊急' && !isRead(a.id)),
    [articles, isRead],
  );

  return (
    <div data-testid="article-list-page">
      <ListIntro />

      {urgentUnread && <UrgentNoticeBanner article={urgentUnread} />}

      <section className="mb-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => e.preventDefault()}
          data-testid="article-filters"
        >
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">キーワード（タイトル・本文）</span>
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="例：年末調整、健康診断"
              className="rounded border border-slate-300 px-3 py-2 text-sm"
              data-testid="filter-keyword"
            />
          </label>

          <FilterGrid>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">カテゴリ</span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as typeof category)
                }
                className="rounded border border-slate-300 px-3 py-2 text-sm"
                data-testid="filter-category"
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
                />
                <span className="font-medium text-slate-700">未読のみ表示</span>
                <span className="tabular-nums text-slate-500" data-testid="list-unread-count">
                  （未読 {unreadCount} 件）
                </span>
              </label>
            </div>
          </FilterGrid>
        </form>
      </section>

      <p className="mb-2 text-sm text-slate-600" data-testid="result-count">
        {filtered.length} 件を表示
      </p>

      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white shadow-sm" data-testid="article-list">
        {filtered.map((article) => {
          const read = isRead(article.id);
          const urgent = article.importance === '緊急';
          return (
            <li
              key={article.id}
              className={
                urgent
                  ? 'border-l-4 border-l-red-600 bg-red-50/40'
                  : read
                    ? 'bg-white'
                    : 'bg-slate-50/80'
              }
              data-testid={`article-row-${article.id}`}
              data-read={read ? 'true' : 'false'}
            >
              <Link
                to={`/articles/${article.id}`}
                className="flex flex-col gap-1 px-4 py-3 hover:bg-slate-50/90 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                data-testid={`article-link-${article.id}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    {!read && (
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full bg-blue-600"
                        aria-label="未読"
                        data-testid={`unread-dot-${article.id}`}
                      />
                    )}
                    <ImportanceBadge importance={article.importance} />
                    <span className="text-xs text-slate-500">{article.category}</span>
                  </div>
                  <p
                    className={`text-base text-slate-900 ${read ? 'font-normal' : 'font-semibold'}`}
                  >
                    {article.title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-slate-600">{article.body}</p>
                </div>
                <div className="shrink-0 text-right text-xs text-slate-500">
                  <p className="font-medium text-slate-700" data-testid={`freshness-${article.id}`}>
                    {formatFreshnessLabel(article.publishedAt)}
                  </p>
                  <p className="mt-0.5 tabular-nums">{formatPublishedDate(article.publishedAt)}</p>
                </div>
              </Link>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-slate-500">該当するお知らせはありません。</li>
        )}
      </ul>
    </div>
  );
}

function ListIntro() {
  return (
    <header className="mb-4">
      <h2 className="text-xl font-semibold text-slate-900">お知らせ一覧</h2>
      <p className="mt-1 text-sm text-slate-600">
        全社連絡・人事・IT などの掲示情報。投稿日の新しさと既読状況を確認できます。
      </p>
    </header>
  );
}

function FilterGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}