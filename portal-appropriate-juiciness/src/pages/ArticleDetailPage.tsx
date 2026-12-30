import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ImportanceBadge } from '../components/articles/ImportanceBadge';
import { usePortal } from '../context/PortalContext';
import { formatFreshnessLabel, formatPublishedDate } from '../utils/demoClock';
import { formatBytes } from '../utils/formatBytes';

export function ArticleDetailPage() {
  const { articleId } = useParams<{ articleId: string }>();
  const { articles, isRead, markRead, recordArticleView } = usePortal();

  const article = articles.find((a) => a.id === articleId);
  const openedRef = useRef(false);
  const [openedAsRead, setOpenedAsRead] = useState(false);

  useEffect(() => {
    if (!article || openedRef.current) return;
    openedRef.current = true;
    markRead(article.id);
    recordArticleView(article.id);
    setOpenedAsRead(true);
  }, [article, markRead, recordArticleView]);

  if (!article) {
    return (
      <div data-testid="article-detail-missing">
        <p className="text-slate-700">お知らせが見つかりませんでした。</p>
        <Link to="/" className="mt-4 inline-block text-blue-700 underline">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const read = isRead(article.id) || openedAsRead;
  const urgent = article.importance === '緊急';

  return (
    <article
      className="detail-enter"
      data-testid="article-detail-page"
      data-article-id={article.id}
      data-read={read ? 'true' : 'false'}
    >
      <nav className="mb-4 text-sm">
        <Link to="/" className="ui-press back-to-list text-blue-700 hover:underline" data-testid="back-to-list">
          <span className="back-to-list-arrow">←</span> お知らせ一覧
        </Link>
      </nav>

      <div
        className={`relative overflow-hidden rounded-lg bg-white p-6 shadow-sm ${
          urgent ? 'border-2 border-red-500' : 'border border-slate-200'
        }`}
      >
        {urgent && <div className="absolute inset-x-0 top-0 h-1.5 bg-red-600" aria-hidden />}
        <DetailMeta article={article} read={read} />

        <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-800" data-testid="article-body">
          {article.body}
        </div>

        {article.hasAttachment && article.attachment && (
          <div
            className="mt-6 rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
            data-testid="article-attachment"
          >
            <p className="font-medium text-slate-800">添付ファイル</p>
            <p className="mt-1 text-slate-700">
              {article.attachment.fileName}
              <span className="ui-status ml-2 text-slate-500">
                （{formatBytes(article.attachment.sizeBytes)}）
              </span>
            </p>
          </div>
        )}

        <footer className="mt-6 flex flex-wrap gap-4 border-t border-slate-200 pt-4 text-sm text-slate-600">
          <span className="ui-status" data-testid="article-view-count">
            閲覧 {article.viewCount.toLocaleString('ja-JP')} 回
          </span>
          <span className="ui-status" data-testid="article-like-count">
            いいね {article.likeCount.toLocaleString('ja-JP')}
          </span>
        </footer>
      </div>
    </article>
  );
}

function DetailMeta({
  article,
  read,
}: {
  article: import('../types/portalArticle').PortalArticle;
  read: boolean;
}) {
  return (
    <header>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <ImportanceBadge importance={article.importance} />
        <span>{article.category}</span>
        <span aria-hidden>·</span>
        <span data-testid="article-freshness">{formatFreshnessLabel(article.publishedAt)}</span>
        <span className="ui-status" data-testid="article-published-at">
          {formatPublishedDate(article.publishedAt)}
        </span>
        {read && (
          <span
            className="read-label-enter rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800"
            data-testid="read-label"
          >
            ✓ 既読
          </span>
        )}
      </div>
      <h1 className="mt-3 text-2xl font-semibold text-slate-900" data-testid="article-title">
        {article.title}
      </h1>
      <p className="mt-2 text-sm text-slate-600" data-testid="article-publisher">
        発信：{article.publisherDepartment}
      </p>
    </header>
  );
}
