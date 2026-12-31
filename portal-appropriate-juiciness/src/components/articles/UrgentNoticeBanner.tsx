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
        className="urgent-banner-enter h-9 border-b border-l-4 border-slate-200 border-l-slate-400 bg-slate-50/95"
        data-testid="urgent-banner"
        data-sticky="true"
        data-read-compact="true"
        role="region"
        aria-label="緊急のお知らせ"
      >
        <Link
          to={`/articles/${article.id}`}
          className="ui-press urgent-banner-link flex h-full w-full cursor-pointer items-center gap-2 px-4 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-slate-400"
          data-testid="urgent-banner-link"
          aria-label={`${article.title} の詳細を開く`}
        >
          <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
            緊急（確認済）
          </span>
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
      className="urgent-banner-enter border-b border-l-4 border-red-200 border-l-red-600 bg-red-50/95 backdrop-blur-sm"
      data-testid="urgent-banner"
      data-sticky="true"
      data-read-compact="false"
      role="region"
      aria-label="緊急のお知らせ"
    >
      <Link
        to={`/articles/${article.id}`}
        className="ui-press urgent-banner-link flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-2 hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-red-700"
        data-testid="urgent-banner-link"
        aria-label={`${article.title} の詳細を開く`}
      >
        <span className="shrink-0 rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">緊急</span>
        <span className="min-w-0 truncate text-sm font-semibold text-red-900">{article.title}</span>
        <span className="ml-auto shrink-0 text-xs font-medium text-red-800">
          詳細を見る <span className="urgent-banner-arrow">→</span>
        </span>
      </Link>
    </div>
  );
}
