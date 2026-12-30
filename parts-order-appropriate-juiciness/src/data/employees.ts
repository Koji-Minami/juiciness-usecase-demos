import type { Employee } from '../types/master';

export const employees: Employee[] = [
  { id: 'emp-001', name: '架空 太郎', department: '第1工場 組立課', role: '購買担当', canApprove: false },
  { id: 'emp-002', name: '架空 花子', department: '第1工場 組立課', role: '課長', canApprove: true },
  { id: 'emp-003', name: '虚构 健一', department: '第1工場', role: '部長', canApprove: true },
  { id: 'emp-004', name: '虚構 美咲', department: '第2工場 加工課', role: '課長', canApprove: true },
  { id: 'emp-005', name: '架藤 誠', department: '第2工場', role: '部長', canApprove: true },
  { id: 'emp-006', name: '蒲生 聡', department: '購買部', role: '購買マネージャー', canApprove: true },
  { id: 'emp-007', name: '桐原 直樹', department: '経営企画部', role: '執行役員', canApprove: true },
  { id: 'emp-008', name: '久慈 裕子', department: '保全課', role: '保全リーダー', canApprove: false },
  { id: 'emp-009', name: '栗栖 浩二', department: '開発試作センター', role: '試作担当', canApprove: false },
  { id: 'emp-010', name: '楠木 綾', department: '品質保証部', role: '品証エンジニア', canApprove: false },
];

export const defaultApplicant = employees[0];