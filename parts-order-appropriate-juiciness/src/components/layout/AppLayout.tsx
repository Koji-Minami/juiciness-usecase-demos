import { Link, Outlet, useLocation } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { useLocale } from '../../i18n/LocaleProvider';
import { PageEnter } from '../../lib/ui/PageEnter';
import { LanguageSwitch } from './LanguageSwitch';

export function AppLayout() {
  const { orders, resetDemoData } = useOrders();
  const location = useLocation();
  const { t } = useLocale();
  const inspectionPendingCount = orders.filter((o) => o.status === '検収待ち').length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500">{t('app.company')}</p>
            <h1 className="text-lg font-semibold text-slate-900">{t('app.title')}</h1>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            <LanguageSwitch />
            <Link
              to="/"
              className={`tactile-press rounded border px-3 py-1.5 text-sm ${
                location.pathname === '/' || location.pathname.startsWith('/orders/')
                  ? 'border-slate-800 bg-slate-800 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {t('nav.list')}
            </Link>
            <Link
              to="/orders/new"
              className={`tactile-press rounded border px-3 py-1.5 text-sm ${
                location.pathname === '/orders/new'
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {t('nav.new')}
            </Link>
            <Link
              to="/inspection"
              className={`tactile-press rounded border px-3 py-1.5 text-sm ${
                location.pathname.startsWith('/inspection')
                  ? 'border-sky-700 bg-sky-700 text-white'
                  : 'border-sky-600 bg-white text-sky-800 hover:bg-sky-50'
              }`}
            >
              {t('nav.inspection')}
              {inspectionPendingCount > 0 && (
                <span className="ml-1.5 rounded bg-sky-200 px-1.5 text-xs font-semibold tabular-nums text-sky-900">
                  {inspectionPendingCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t('nav.resetConfirm'))) {
                  resetDemoData();
                  window.location.href = '/';
                }
              }}
              className="tactile-press rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              {t('nav.reset')}
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <PageEnter>
          <Outlet />
        </PageEnter>
      </main>
    </div>
  );
}
