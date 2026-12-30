import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { OrderProvider } from './context/OrderContext';
import { LocaleProvider } from './i18n/LocaleProvider';
import { InspectionDetailPage } from './pages/InspectionDetailPage';
import { InspectionListPage } from './pages/InspectionListPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrderListPage } from './pages/OrderListPage';
import { WizardPage } from './pages/WizardPage';

export default function App() {
  return (
    <LocaleProvider>
      <MotionConfig reducedMotion="user">
        <OrderProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<OrderListPage />} />
                <Route path="orders/new" element={<WizardPage />} />
                <Route path="orders/:orderId/edit" element={<WizardPage />} />
                <Route path="inspection" element={<InspectionListPage />} />
                <Route path="inspection/:orderId" element={<InspectionDetailPage />} />
                <Route path="orders/:id" element={<OrderDetailPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </OrderProvider>
      </MotionConfig>
    </LocaleProvider>
  );
}
