import { Link, Outlet } from 'react-router-dom';
import { portalCompanyProfile } from '../../data/portalCompanyProfile';
import { usePortal } from '../../context/PortalContext';
import { UrgentNoticeBanner } from '../articles/UrgentNoticeBanner';

export function AppLayout() {
  const { articles, isRead, unreadCount, resetDemoData } = usePortal();
  const urgent = articles.find((a) => a.importance === '緊急');

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="sticky top-0 z-40">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-500">
                {portalCompanyProfile.shortName}
              </p>
              <h1 className="flex flex-wrap items-center gap-2 text-lg font-semibold text-slate-900">
                {portalCompanyProfile.portalProductName}
                <span className="rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  Appropriate
                </span>
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="ui-press rounded border border-slate-800 bg-slate-800 px-3 py-1.5 text-sm text-white"
              >
                お知らせ一覧
                {unreadCount > 0 && (
                  <span
                    className="ui-status ml-1.5 rounded bg-amber-200 px-1.5 text-xs font-semibold text-amber-950"
                    data-testid="header-unread-count"
                  >
                    未読 {unreadCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                data-testid="reset-demo-data"
                onClick={() => {
                  if (window.confirm('デモデータを初期状態に戻します。よろしいですか？')) {
                    resetDemoData();
                    window.location.href = '/';
                  }
                }}
                className="ui-press rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                デモデータを初期化
              </button>
            </div>
          </div>
        </header>
        {urgent && <UrgentNoticeBanner article={urgent} read={isRead(urgent.id)} />}
      </div>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
