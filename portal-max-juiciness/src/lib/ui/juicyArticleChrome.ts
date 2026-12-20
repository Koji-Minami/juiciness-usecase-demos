/** 一覧・詳細で「重要度」を見た目上ほぼ均一に騒がしくする装飾ラベル（緊急専用バナーは付けない）。 */
const DECOR_LABELS = [
  'HOT',
  'PICK',
  'NEW',
  '注目',
  'おすすめ',
  '話題',
  'CHECK',
  '★',
  'MAX',
  '緊急度MAX',
] as const;

export function decorativeLabelForArticle(articleId: string, index: number): string {
  let hash = index;
  for (let i = 0; i < articleId.length; i++) hash = (hash * 31 + articleId.charCodeAt(i)) | 0;
  return DECOR_LABELS[Math.abs(hash) % DECOR_LABELS.length];
}

export function gradientClassForIndex(index: number): string {
  const gradients = [
    'from-rose-500/15 via-amber-400/20 to-violet-500/15',
    'from-sky-500/15 via-fuchsia-400/20 to-emerald-500/15',
    'from-orange-500/15 via-pink-400/20 to-blue-500/15',
    'from-lime-500/15 via-cyan-400/20 to-indigo-500/15',
  ];
  return gradients[index % gradients.length];
}