import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { PortalProvider } from './context/PortalContext';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticleListPage } from './pages/ArticleListPage';

export default function App() {
  return (
    <PortalProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<ArticleListPage />} />
            <Route path="articles/:articleId" element={<ArticleDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PortalProvider>
  );
}