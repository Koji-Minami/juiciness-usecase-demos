/**
 * トップページ・ヒーローカルーセルに載せる記事と画像（記事本文・並び順は initialPortalArticles を変更しない）。
 * 各アプリは imageFile を public 以下に配置したうえで参照する。
 */
export interface PortalCarouselFeaturedItem {
  articleId: string;
  /** public ルートからのパス（例: carousel/hero-factory.svg） */
  imageFile: string;
  imageAlt: string;
}

export const portalCarouselFeatured: PortalCarouselFeaturedItem[] = [
  {
    articleId: 'pa-2026-021',
    imageFile: 'carousel/hero-it-outage.svg',
    imageAlt: '東洋精機製作所のサーバー室とモニター（イラスト）',
  },
  {
    articleId: 'pa-2026-020',
    imageFile: 'carousel/hero-year-end.svg',
    imageAlt: '年末年始の静かな本社オフィス（イラスト）',
  },
  {
    articleId: 'pa-2026-012',
    imageFile: 'carousel/hero-skill-event.svg',
    imageAlt: '第1工場での社内技能競技大会の様子（イラスト）',
  },
  {
    articleId: 'pa-2026-018',
    imageFile: 'carousel/hero-cafeteria.svg',
    imageAlt: '社員食堂の冬野菜定食コーナー（イラスト）',
  },
];