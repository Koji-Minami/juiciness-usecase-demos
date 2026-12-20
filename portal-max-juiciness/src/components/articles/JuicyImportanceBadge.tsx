import { motion } from 'motion/react';
import type { PortalArticleImportance } from '../../types/portalArticle';

/** 緊急・通常とも同一の虹色脈動バッジ（重要度の視覚的重みを均一化）。 */
export function JuicyImportanceBadge({ importance }: { importance: PortalArticleImportance }) {
  return (
    <motion.span
      animate={{ scale: [1, 1.08, 1], rotate: [0, 2, -2, 0] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      className="juicy-importance-uniform inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md"
      data-testid="importance-badge"
    >
      {importance === '緊急' ? '緊急' : '通常'}
    </motion.span>
  );
}