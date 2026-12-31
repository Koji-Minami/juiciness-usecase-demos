import { createInitialOrders } from '../data/initialOrders';
import type { PurchaseOrder } from '../types/order';

export const STORAGE_KEY = 'toyoseiki-parts-order-demo-v2-appropriate';

export function loadOrders(): PurchaseOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialOrders();
    const parsed = JSON.parse(raw) as PurchaseOrder[];
    if (!Array.isArray(parsed) || parsed.length === 0) return createInitialOrders();
    return parsed;
  } catch {
    return createInitialOrders();
  }
}

export function saveOrders(orders: PurchaseOrder[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export function resetOrders(): PurchaseOrder[] {
  const initial = createInitialOrders();
  saveOrders(initial);
  return initial;
}

export function generateApplicationNumber(existing: PurchaseOrder[]): string {
  const year = new Date().getFullYear();
  const nums = existing
    .map((o) => o.applicationNumber.match(/^PO-\d{4}-(\d+)$/))
    .filter(Boolean)
    .map((m) => parseInt((m as RegExpMatchArray)[1], 10));
  const next = (nums.length ? Math.max(...nums) : 100) + 1;
  return `PO-${year}-${String(next).padStart(4, '0')}`;
}

export function emptyLineItem(): import('../types/order').LineItem {
  return {
    id: crypto.randomUUID(),
    partCode: '',
    name: '',
    modelNumber: '',
    quantity: 1,
    unit: '個',
    unitPrice: 0,
  };
}