import type { LineItem } from '../types/order';
import { TAX_RATE } from '../types/order';

export function lineSubtotal(item: LineItem): number {
  return Math.round(item.quantity * item.unitPrice);
}

export function calculateTotals(lineItems: LineItem[]) {
  const subtotalExTax = lineItems.reduce((sum, item) => sum + lineSubtotal(item), 0);
  const tax = Math.round(subtotalExTax * TAX_RATE);
  const totalInclTax = subtotalExTax + tax;
  return { subtotalExTax, tax, totalInclTax };
}

export function formatYen(amount: number): string {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount);
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}