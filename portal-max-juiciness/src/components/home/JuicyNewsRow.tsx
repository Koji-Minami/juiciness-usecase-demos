import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { PortalArticle } from '../../types/portalArticle';
import { formatPublishedDate } from '../../utils/format';
import { JuicyImportanceBadge } from '../articles/JuicyImportanceBadge';
import { decorativeLabelForArticle, gradientClassForIndex } from '../../lib/ui/juicyArticleChrome';

export function JuicyNewsRow({
  article,
  index,
  read,
}: {
  article: PortalArticle;
  index: number;
  read: boolean;
}) {
  const decor = decorativeLabelForArticle(article.id, index);
  const grad = gradientClassForIndex(index);
  const staggerDelay = Math.min(index * 0.018, 0.28);

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: staggerDelay, duration: 0.28 }}
      className={`juicy-news-row relative border-b border-slate-200/80 bg-gradient-to-r ${grad} last:border-b-0`}
      data-testid={`article-row-${article.id}`}
      data-read={read ? 'true' : 'false'}
    >
      <Link
        to={`/articles/${article.id}`}
        className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
        data-testid={`article-link-${article.id}`}
      >
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            {!read && (
              <span
                className="juicy-unread-dot inline-block h-2.5 w-2.5 rounded-full"
                aria-label="未読"
                data-testid={`unread-dot-${article.id}`}
              />
            )}
            <JuicyImportanceBadge importance={article.importance} />
            <span className="rounded-full bg-slate-800/75 px-2 py-0.5 text-[10px] font-semibold text-white">
              {article.category}
            </span>
            <motion.span
              className="rounded bg-gradient-to-r from-pink-500 to-violet-600 px-1.5 py-0.5 text-[9px] font-black text-white"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: (index % 5) * 0.1 }}
            >
              {decor}
            </motion.span>
          </div>
          <p className={`text-base text-slate-900 ${read ? 'font-medium' : 'font-bold'}`}>{article.title}</p>
        </div>
        <p className="shrink-0 tabular-nums text-sm font-semibold text-slate-700">
          {formatPublishedDate(article.publishedAt)}
        </p>
      </Link>
    </motion.li>
  );
}