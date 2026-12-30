import type { PortalCompanyProfile } from '../types/portalArticle';

/** 部品発注デモと同一の架空会社（プログラムから参照する要約） */
export const portalCompanyProfile: PortalCompanyProfile = {
  legalName: '株式会社東洋精機製作所',
  shortName: '東洋精機製作所',
  industry: '精密機械・産業用装置の製造',
  employeeCount: 1850,
  foundedYear: 1962,
  headquarters: '神奈川県横浜市旭区東洋精機町1-1（架空）',
  sites: [
    { id: 'site-hq', name: '本社', location: '神奈川県横浜市旭区（架空）' },
    { id: 'site-f1', name: '第1工場', location: '神奈川県足柄上郡山北町（架空）' },
    { id: 'site-f2', name: '第2工場', location: '静岡県榛原郡川根本町（架空）' },
  ],
  departments: [
    '総務部',
    '人事部',
    '情報システム部',
    '製造部',
    '品質保証部',
    '営業部',
    '購買部',
    '開発試作センター',
    '保全課',
  ],
  portalProductName: '東洋精機 社内ポータル',
};