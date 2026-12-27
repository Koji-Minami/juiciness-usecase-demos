import { motion } from 'motion/react';
import type { PortalArticleCategory } from '../../types/portalArticle';

export function JuicyCategoryChip({
  category,
  active,
  onClick,
  testId,
}: {
  category: PortalArticleCategory | 'すべて';
  active: boolean;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <motion.button
      type="button"
      data-testid={testId}
      onClick={onClick}
      whileHover={{ y: -5, scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      animate={active ? { y: [0, -3, 0] } : undefined}
      transition={active ? { duration: 1.1, repeat: Infinity } : undefined}
      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
        active
          ? 'juicy-filter-active border-transparent text-white shadow-lg'
          : 'border-slate-300 bg-white text-slate-800 hover:border-violet-400 hover:bg-violet-50'
      }`}
    >
      {category}
    </motion.button>
  );
}