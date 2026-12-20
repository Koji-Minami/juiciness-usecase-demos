import type { PartMasterRow } from '../types/master';

export const partsMaster: PartMasterRow[] = [
  {
    id: 'pm-001',
    partCode: 'MTR-AC50-DRV',
    name: 'ACサーボモータ 50W',
    modelNumber: 'TSM-AC50-B',
    defaultUnit: '個',
    referenceUnitPrice: 128000,
  },
  {
    id: 'pm-002',
    partCode: 'SFT-SUS304-12',
    name: 'SUS304 精密シャフト',
    modelNumber: 'PS-S304-12x400',
    defaultUnit: '本',
    referenceUnitPrice: 18500,
  },
  {
    id: 'pm-003',
    partCode: 'SNS-PHO-PROX',
    name: '光電センサ',
    modelNumber: 'E3Z-D62',
    defaultUnit: '個',
    referenceUnitPrice: 4200,
  },
  {
    id: 'pm-004',
    partCode: 'FRM-AL-4040',
    name: 'アルミ押出フレーム',
    modelNumber: 'AL-4040-2000',
    defaultUnit: '本',
    referenceUnitPrice: 6800,
  },
  {
    id: 'pm-005',
    partCode: 'LNR-BS-16',
    name: 'ボールねじユニット',
    modelNumber: 'BNKU-1605-450',
    defaultUnit: 'セット',
    referenceUnitPrice: 42000,
  },
  {
    id: 'pm-006',
    partCode: 'GSK-SI-HR',
    name: '耐熱シリコンガスケット',
    modelNumber: 'SG-HR-3T-試作',
    defaultUnit: '箱',
    referenceUnitPrice: 9500,
  },
].map((row) => ({
  ...row,
  defaultUnit: row.defaultUnit as '個' | '本' | 'セット' | '箱' | 'm',
}));