import { Link } from 'react-router-dom';
import type { PortalArticle } from '../../types/portalArticle';

export function UrgentNoticeBanner({
  article,
  read,
}: {
  article: PortalArticle;
  read: boolean;
}) {
  if (read) {
    return (
      <div
        className="urgent-banner-enter flex h-9 items-center gap-2 border-b border-l-4 border-slate-200 border-l-slate-400 bg-slate-50/95 px-4"
        data-testid="urgent-banner"
        data-sticky="true"
        data-read-compact="true"
        role="region"
        aria-label="緊急のお知らせ"
      >
        <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
          緊急（確認済）
        </span>
        <Link
          to={`/articles/${article.id}`}
          className="ui-press urgent-banner-link flex min-w-0 flex-1 items-center gap-2 text-sm text-slate-700 hover:bg-slate-100/80"
          data-testid="urgent-banner-link"
        >
          <span className="min-w-0 truncate font-medium">{article.title}</span>
          <span className="ml-auto shrink-0 text-xs text-slate-500">
            詳細を見る <span className="urgent-banner-arrow">→</span>
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div
      className="urgent-banner-enter flex min-h-11 items-center gap-3 border-b border-l-4 border-red-200 border-l-red-600 bg-red-50/95 px-4 py-2 backdrop-blur-sm"
      data-testid="urgent-banner"
      data-sticky="true"
      data-read-compact="false"
      role="region"
      aria-label="緊急のお知らせ"
    >
      <span className="shrink-0 rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">緊急</span>
      <Link
        to={`/articles/${article.id}`}
        className="ui-press urgent-banner-link flex min-w-0 flex-1 items-center gap-3 rounded px-1 py-0.5 hover:bg-red-100/80"
        data-testid="urgent-banner-link"
      >
        <span className="min-w-0 truncate text-sm font-semibold text-red-900">{article.title}</span>
        <span className="ml-auto shrink-0 text-xs font-medium text-red-800">
          詳細を見る <span className="urgent-banner-arrow">→</span>
        </span>
      </Link>
    </div>
  );
}
