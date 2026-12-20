import type { PortalArticleImportance } from '../../types/portalArticle';

export function ImportanceBadge({ importance }: { importance: PortalArticleImportance }) {
  if (importance === '緊急') {
    return (
      <span className="inline-flex shrink-0 items-center rounded border border-red-700 bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
        緊急
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
      通常
    </span>
  );
}