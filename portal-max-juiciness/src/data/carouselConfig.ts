/** カルーセル掲載記事（pa-2026-021 緊急は意図的に除外） */
export const CAROUSEL_FEATURED_ARTICLE_IDS = [
  'pa-2026-018',
  'pa-2026-020',
  'pa-2026-019',
  'pa-2026-012',
] as const;

export const CAROUSEL_HERO_IMAGE_BY_ARTICLE_ID: Record<(typeof CAROUSEL_FEATURED_ARTICLE_IDS)[number], string> = {
  'pa-2026-018': '/carousel/hero-factory-floor.svg',
  'pa-2026-020': '/carousel/hero-office-holiday.svg',
  'pa-2026-019': '/carousel/hero-company-event.svg',
  'pa-2026-012': '/carousel/hero-skill-fair.svg',
};