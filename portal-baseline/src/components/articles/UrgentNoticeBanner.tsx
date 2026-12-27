import { Link } from 'react-router-dom';
import type { PortalArticle } from '../../types/portalArticle';

export function UrgentNoticeBanner({ article }: { article: PortalArticle }) {
  return (
    <div
      className="mb-4 rounded-lg border-2 border-red-600 bg-red-50 px-4 py-3"
      data-testid="urgent-banner"
    >
      <p className="text-sm font-semibold text-red-800">緊急のお知らせがあります</p>
      <Link
        to={`/articles/${article.id}`}
        className="mt-1 block text-base font-semibold text-red-900 underline decoration-red-400 underline-offset-2 hover:text-red-700"
        data-testid="urgent-banner-link"
      >
        {article.title}
      </Link>
    </div>
  );
}