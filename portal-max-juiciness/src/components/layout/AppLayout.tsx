import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { JuicyButton } from '../../lib/ui/JuicyButton';
import { usePortal } from '../../context/PortalContext';
import { countUnread } from '../../utils/articleFilters';
import { portalCompanyProfile } from '../../data/portalCompanyProfile';

export function AppLayout() {
  const { articles, persisted, resetDemoData } = usePortal();
  const location = useLocation();
  const unread = countUnread(articles, persisted);
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="juicy-header-band border-b border-white/60">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <motion.div
                animate={{ rotate: [0, 6, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-fuchsia-500 text-lg font-black text-white shadow-lg shadow-violet-500/40"
                aria-hidden
              >
                東
              </motion.div>
              <div>
                <p className="text-xs font-medium tracking-wide text-slate-500">
                  {portalCompanyProfile.shortName}
                </p>
                <h1 className="text-lg font-bold text-slate-900">
                  {portalCompanyProfile.portalProductName}
                  <span className="ml-2 inline-flex items-center rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-md shadow-violet-500/30">
                    Max Juiciness
                  </span>
                </h1>
              </div>
            </motion.div>
            <nav className="flex flex-wrap items-center gap-2">
              <motion.span
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="juicy-unread-orbit rounded-full px-3 py-1 text-xs font-bold text-white"
                data-testid="unread-count-badge"
              >
                未読 {unread} 件
              </motion.span>
              <Link
                to="/"
                data-testid="nav-list"
                className="inline-block rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50"
              >
                お知らせ一覧
              </Link>
              <JuicyButton
                variant="secondary"
                className="px-3 py-1.5 text-sm"
                data-testid="reset-demo"
                onClick={() => {
                  if (window.confirm('サンプルデータを初期状態に戻します。よろしいですか？')) {
                    resetDemoData();
                    window.location.href = '/';
                  }
                }}
              >
                デモデータを初期化
              </JuicyButton>
            </nav>
          </div>
        </div>
        <motion.div
          className="h-1 w-full bg-gradient-to-r from-pink-500 via-amber-400 to-violet-600"
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          style={{ backgroundSize: '200% 100%' }}
          aria-hidden
        />
      </header>
      <main className="mx-auto max-w-5xl overflow-x-hidden px-4 py-6">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}