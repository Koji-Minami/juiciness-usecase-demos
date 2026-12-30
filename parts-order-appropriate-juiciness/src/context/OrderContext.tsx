import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { PurchaseOrder } from '../types/order';
import { loadOrders, resetOrders as resetStorage, saveOrders } from '../utils/storage';

interface OrderContextValue {
  orders: PurchaseOrder[];
  upsertOrder: (order: PurchaseOrder) => void;
  replaceOrders: (orders: PurchaseOrder[]) => void;
  resetDemoData: () => void;
  getOrder: (id: string) => PurchaseOrder | undefined;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<PurchaseOrder[]>(() => loadOrders());

  const persist = useCallback((next: PurchaseOrder[]) => {
    setOrders(next);
    saveOrders(next);
  }, []);

  const upsertOrder = useCallback(
    (order: PurchaseOrder) => {
      const next = orders.some((o) => o.id === order.id)
        ? orders.map((o) => (o.id === order.id ? order : o))
        : [...orders, order];
      persist(next);
    },
    [orders, persist],
  );

  const replaceOrders = useCallback((next: PurchaseOrder[]) => persist(next), [persist]);

  const resetDemoData = useCallback(() => {
    persist(resetStorage());
  }, [persist]);

  const getOrder = useCallback((id: string) => orders.find((o) => o.id === id), [orders]);

  const value = useMemo(
    () => ({ orders, upsertOrder, replaceOrders, resetDemoData, getOrder }),
    [orders, upsertOrder, replaceOrders, resetDemoData, getOrder],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used within OrderProvider');
  return ctx;
}