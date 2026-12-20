import { Link, Outlet } from 'react-router-dom';
import { portalCompanyProfile } from '../../data/portalCompanyProfile';
import { usePortal } from '../../context/PortalContext';

export function AppLayout() {
  const { unreadCount, resetDemoData } = usePortal();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500">
              {portalCompanyProfile.shortName}
            </p>
            <h1 className="text-lg font-semibold text-slate-900">
              {portalCompanyProfile.portalProductName}（通常版）
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="rounded border border-slate-800 bg-slate-800 px-3 py-1.5 text-sm text-white"
            >
              お知らせ一覧
              {unreadCount > 0 && (
                <span
                  className="ml-1.5 rounded bg-amber-200 px-1.5 text-xs font-semibold tabular-nums text-amber-950"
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
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              デモデータを初期化
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}