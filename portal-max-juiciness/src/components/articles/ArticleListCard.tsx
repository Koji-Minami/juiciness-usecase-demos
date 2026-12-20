import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { PortalArticle } from '../../types/portalArticle';
import { formatPublishedDate } from '../../utils/format';
import { JuicyImportanceBadge } from './JuicyImportanceBadge';
import {
  decorativeLabelForArticle,
  gradientClassForIndex,
} from '../../lib/ui/juicyArticleChrome';

export function ArticleListCard({
  article,
  index,
  unread,
}: {
  article: PortalArticle;
  index: number;
  unread: boolean;
}) {
  const decor = decorativeLabelForArticle(article.id, index);
  const grad = gradientClassForIndex(index);

  return (
    <motion.li
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, type: 'spring', stiffness: 320, damping: 28 }}
    >
      <Link to={`/articles/${article.id}`} data-testid={`article-link-${article.id}`} className="block">
        <motion.article
          whileHover={{
            y: -10,
            scale: 1.02,
            rotate: index % 2 === 0 ? -0.6 : 0.6,
            boxShadow: '0 22px 40px rgb(124 58 237 / 0.22)',
          }}
          className={`juicy-article-card relative overflow-hidden rounded-2xl border border-white/60 bg-gradient-to-br ${grad} p-4 shadow-md ring-2 ring-violet-400/30`}
        >
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-amber-300/40 to-fuchsia-400/30 blur-xl" />
          <motion.span
            className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-violet-600 px-2 py-0.5 text-[10px] font-black text-white shadow-lg"
            animate={{ scale: [1, 1.12, 1], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 1.3, repeat: Infinity }}
          >
            {decor}
          </motion.span>
          <motion.span
            className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 px-2 py-0.5 text-[10px] font-black text-white shadow-lg"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          >
            {article.importance === '緊急' ? 'お知らせ' : 'お知らせ'}
          </motion.span>
          <div className="flex flex-wrap items-start gap-2 pt-6">
            <JuicyImportanceBadge importance={article.importance} />
            <motion.span
              className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold text-white"
              animate={{ opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              {article.category}
            </motion.span>
            {unread && (
              <motion.span
                className="juicy-unread-dot rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                data-testid={`unread-marker-${article.id}`}
              >
                未読
              </motion.span>
            )}
          </div>
          <h2 className="mt-2 text-base font-bold leading-snug text-slate-900">{article.title}</h2>
          <p className="mt-1 line-clamp-2 text-sm text-slate-700">{article.body}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
            <span>{formatPublishedDate(article.publishedAt)}</span>
            <span>{article.publisherDepartment}</span>
            {article.hasAttachment && (
              <motion.span
                className="font-semibold text-violet-700"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                添付あり
              </motion.span>
            )}
          </div>
        </motion.article>
      </Link>
    </motion.li>
  );
}