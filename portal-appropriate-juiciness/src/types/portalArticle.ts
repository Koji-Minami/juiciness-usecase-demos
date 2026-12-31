/** 社内ポータル用ドメイン型（parts-order の型とは別名空間） */

export type PortalArticleCategory =
  | '全社連絡'
  | '人事'
  | 'IT'
  | '食堂・福利厚生'
  | '社内イベント'
  | '安全衛生';

export type PortalArticleImportance = '緊急' | '通常';

export interface PortalArticleAttachmentMeta {
  id: string;
  fileName: string;
  sizeBytes: number;
}

export interface PortalArticle {
  id: string;
  title: string;
  category: PortalArticleCategory;
  importance: PortalArticleImportance;
  /** ISO 8601（日付のみ: YYYY-MM-DD） */
  publishedAt: string;
  /** 本文（デモではプレーンテキスト。改行は \n） */
  body: string;
  publisherDepartment: string;
  initiallyRead: boolean;
  hasAttachment: boolean;
  attachment?: PortalArticleAttachmentMeta;
  viewCount: number;
  likeCount: number;
}

export interface PortalCompanyProfile {
  legalName: string;
  shortName: string;
  industry: string;
  employeeCount: number;
  foundedYear: number;
  headquarters: string;
  sites: Array<{ id: string; name: string; location: string }>;
  departments: string[];
  portalProductName: string;
}