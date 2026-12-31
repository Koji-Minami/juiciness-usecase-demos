import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePortal } from '../../context/PortalContext';
import {
  ALL_CATEGORIES_LABEL,
  filterArticles,
  PORTAL_CATEGORIES,
} from '../../utils/articleSearch';
import { formatPublishedDate } from '../../utils/demoClock';

export function CompactNewsSection() {
  const { articles, isRead, unreadCount } = usePortal();
  const [category, setCategory] = useState<
    typeof ALL_CATEGORIES_LABEL | (typeof PORTAL_CATEGORIES)[number]
  >(ALL_CATEGORIES_LABEL);
  const [keyword, setKeyword] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [listAnimKey, setListAnimKey] = useState(0);
  const filterReadyRef = useRef(false);

  const filtered = useMemo(
    () => filterArticles(articles, { category, keyword, unreadOnly, isRead }),
    [articles, category, keyword, unreadOnly, isRead],
  );

  const filtersActive =
    category !== ALL_CATEGORIES_LABEL || keyword.trim() !== '' || unreadOnly;

  useEffect(() => {
    if (!filterReadyRef.current) {
      filterReadyRef.current = true;
      return;
    }
    setListAnimKey((k) => k + 1);
  }, [category, keyword, unreadOnly]);

  function clearFilters() {
    setCategory(ALL_CATEGORIES_LABEL);
    setKeyword('');
    setUnreadOnly(false);
  }

  return (
    <section data-testid="news-section">
      <h2 className="text-base font-semibold text-slate-900">お知らせ</h2>
      <p className="mt-1 text-sm text-slate-600">日付・カテゴリ・タイトルで探す簡易一覧</p>

      <section className="mb-3 mt-4 rounded-lg border border-slate-200 bg-white p-4">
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
              className="ui-no-motion rounded border border-slate-300 px-3 py-2 text-sm"
              data-testid="filter-keyword"
            />
          </label>
          <FilterGrid>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">カテゴリ</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="ui-no-motion rounded border border-slate-300 px-3 py-2 text-sm"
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
            <div className="flex flex-col justify-end text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={unreadOnly}
                  onChange={(e) => setUnreadOnly(e.target.checked)}
                  className="ui-no-motion"
                  data-testid="filter-unread-only"
                />
                <span className="font-medium text-slate-700">未読のみ表示</span>
                <span className="ui-status text-slate-500" data-testid="list-unread-count">
                  （未読 {unreadCount} 件）
                </span>
              </label>
            </div>
          </FilterGrid>
        </form>
      </section>

      <p className="ui-status mb-2 text-sm text-slate-600" data-testid="result-count" aria-live="polite">
        {filtered.length} 件を表示
      </p>

      <ul
        key={listAnimKey}
        className={`divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white text-sm shadow-sm ${
          listAnimKey > 0 ? 'list-refresh' : ''
        }`}
        data-testid="article-list"
      >
        {filtered.map((article) => {
          const read = isRead(article.id);
          const urgent = article.importance === '緊急';
          return (
            <li
              key={article.id}
              className={
                urgent
                  ? 'border-l-4 border-l-red-600 bg-red-50/70 hover:bg-red-50'
                  : read
                    ? 'bg-white hover:bg-slate-100/70'
                    : 'bg-slate-50/70 hover:bg-slate-100/70'
              }
              data-testid={`article-row-${article.id}`}
              data-read={read ? 'true' : 'false'}
            >
              <Link
                to={`/articles/${article.id}`}
                className="flex w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-colors duration-[120ms] hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-slate-400"
                data-testid={`article-link-${article.id}`}
                aria-label={`${article.title} の詳細を開く`}
              >
                {!read && (
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-blue-600"
                    aria-label="未読"
                    data-testid={`unread-dot-${article.id}`}
                  />
                )}
                <time
                  className="ui-status shrink-0 text-slate-500"
                  dateTime={article.publishedAt}
                >
                  {formatPublishedDate(article.publishedAt).replace(/（[日月火水木金土]）/, '')}
                </time>
                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                  {article.category}
                </span>
                {urgent && (
                  <span className="shrink-0 rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                    緊急
                  </span>
                )}
                <span
                  className={`min-w-0 flex-1 ${read ? 'font-normal text-slate-700' : 'font-semibold text-slate-900'}`}
                >
                  {article.title}
                </span>
              </Link>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="px-4 py-8 text-center text-slate-500">
            <p>該当するお知らせはありません。</p>
            {filtersActive && (
              <button
                type="button"
                className="ui-press mt-3 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                onClick={clearFilters}
              >
                絞り込み条件をクリア
              </button>
            )}
          </li>
        )}
      </ul>
    </section>
  );
}

function FilterGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}
