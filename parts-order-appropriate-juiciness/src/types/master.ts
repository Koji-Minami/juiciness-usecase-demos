export interface Employee {
  id: string;
  name: string;
  department: string;
  role: string;
  canApprove: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  code: string;
}

export interface PartMasterRow {
  id: string;
  partCode: string;
  name: string;
  modelNumber: string;
  defaultUnit: '個' | '本' | 'セット' | '箱' | 'm';
  referenceUnitPrice: number;
}