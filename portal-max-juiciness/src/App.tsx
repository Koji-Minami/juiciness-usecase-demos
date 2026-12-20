import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PortalProvider } from './context/PortalContext';
import { AppLayout } from './components/layout/AppLayout';
import { PortalHomePage } from './pages/PortalHomePage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';

export default function App() {
  return (
    <PortalProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<PortalHomePage />} />
            <Route path="/articles/:articleId" element={<ArticleDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PortalProvider>
  );
}