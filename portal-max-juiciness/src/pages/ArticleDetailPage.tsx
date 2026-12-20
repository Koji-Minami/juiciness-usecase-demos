import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { JuicyImportanceBadge } from '../components/articles/JuicyImportanceBadge';
import { JuicyPanel } from '../lib/ui/JuicyCard';
import { AnimatedCounter } from '../lib/ui/AnimatedCounter';
import { usePortal } from '../context/PortalContext';
import { formatFileSize, formatPublishedDate } from '../utils/format';
import { isArticleRead } from '../utils/storage';
import { burstPortalSparkle } from '../lib/ui/confetti';
import {
  decorativeLabelForArticle,
  gradientClassForIndex,
} from '../lib/ui/juicyArticleChrome';

export function ArticleDetailPage() {
  const { articleId } = useParams<{ articleId: string }>();
  const { getArticle, articles, openArticle, persisted } = usePortal();
  const article = articleId ? getArticle(articleId) : undefined;
  const index = article ? articles.findIndex((a) => a.id === article.id) : 0;
  const [markedRead, setMarkedRead] = useState(false);

  useEffect(() => {
    if (!articleId || !article) return;
    openArticle(articleId);
    setMarkedRead(true);
    burstPortalSparkle();
  }, [articleId, article, openArticle]);

  if (!article) {
    return (
      <div className="text-center">
        <p className="text-slate-600">お知らせが見つかりません。</p>
        <Link to="/" className="mt-4 inline-block text-blue-700 underline">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const decor = decorativeLabelForArticle(article.id, index);
  const grad = gradientClassForIndex(index);

  const read = article ? isArticleRead(persisted, article) || markedRead : false;

  return (
    <article className="space-y-5" data-testid="article-detail-page" data-article-id={article.id}>
      <nav className="text-sm">
        <Link to="/" className="text-blue-700 hover:underline" data-testid="back-to-list">
          ← お知らせ一覧
        </Link>
      </nav>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`juicy-article-card relative overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br ${grad} p-6 shadow-xl ring-2 ring-fuchsia-400/40`}
      >
        <motion.span
          className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-lime-500 via-amber-400 to-rose-500 px-3 py-1 text-xs font-black text-white shadow-lg"
          animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        >
          {decor}
        </motion.span>
        <div className="flex flex-wrap items-center gap-2">
          <JuicyImportanceBadge importance={article.importance} />
          <motion.span
            className="rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 px-3 py-1 text-xs font-bold text-white"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {article.category}
          </motion.span>
          {read && (
            <span className="juicy-unread-dot rounded-full px-2 py-0.5 text-xs font-bold text-white" data-testid="read-label">
              既読
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold leading-snug text-slate-900" data-testid="article-title">
          {article.title}
        </h1>

        <dl className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">公開日</dt>
            <dd data-testid="article-published">{formatPublishedDate(article.publishedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">発信部署</dt>
            <dd data-testid="article-department">{article.publisherDepartment}</dd>
          </div>
        </dl>
      </motion.div>

      <JuicyPanel>
        <motion.div
          className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800"
          data-testid="article-body"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          {article.body}
        </motion.div>

        {article.hasAttachment && article.attachment && (
          <motion.div
            className="mt-6 rounded-xl border border-violet-200 bg-violet-50/80 p-4"
            data-testid="article-attachment"
            whileHover={{ scale: 1.02 }}
          >
            <p className="text-xs font-semibold text-violet-800">添付ファイル</p>
            <p className="mt-1 text-sm font-medium text-slate-900">{article.attachment.fileName}</p>
            <p className="text-xs text-slate-600">{formatFileSize(article.attachment.sizeBytes)}</p>
          </motion.div>
        )}

        <div className="mt-6 flex flex-wrap gap-6 border-t border-slate-200 pt-4 text-sm">
          <div>
            <span className="text-slate-500">閲覧 </span>
            <AnimatedCounter value={article.viewCount} className="text-lg font-bold text-blue-700" />
            <span data-testid="article-views" className="sr-only">
              {article.viewCount}
            </span>
          </div>
          <div>
            <span className="text-slate-500">いいね </span>
            <AnimatedCounter value={article.likeCount} className="text-lg font-bold text-pink-600" />
            <span data-testid="article-likes" className="sr-only">
              {article.likeCount}
            </span>
          </div>
        </div>
      </JuicyPanel>
    </article>
  );
}