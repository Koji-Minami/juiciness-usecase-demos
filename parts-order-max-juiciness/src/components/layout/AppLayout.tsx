import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { JuicyButton, juicyNavLinkClass, JuicyNavLink } from '../../lib/ui/JuicyButton';
import { useSelectThenNavigate } from '../../lib/ui/selectThenNavigate';
import { useOrders } from '../../context/OrderContext';

export function AppLayout() {
  const { orders, resetDemoData } = useOrders();
  const location = useLocation();
  const { pulling } = useSelectThenNavigate();
  const inspectionPendingCount = orders.filter((o) => o.status === '検収待ち').length;

  const newActive = location.pathname === '/orders/new';
  const listActive = !newActive && (location.pathname === '/' || location.pathname.startsWith('/orders/'));
  const inspectionActive = location.pathname.startsWith('/inspection');

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="juicy-header-band border-b border-white/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
              <p className="text-xs font-medium tracking-wide text-slate-500">東洋精機製作所</p>
              <h1 className="text-lg font-bold text-slate-900">
                部品発注システム
                <span className="ml-2 inline-flex items-center rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-md shadow-violet-500/30">
                  Max Juiciness
                </span>
              </h1>
            </motion.div>
            <nav className="flex flex-wrap items-center gap-2">
              <JuicyNavLink active={listActive}>
                <Link to="/" className={juicyNavLinkClass(listActive, 'slate')}>
                  発注一覧・承認状況
                </Link>
              </JuicyNavLink>
              <JuicyNavLink active={newActive}>
                <Link to="/orders/new" className={juicyNavLinkClass(newActive, 'blue')}>
                  新規発注申請
                </Link>
              </JuicyNavLink>
              <JuicyNavLink active={inspectionActive}>
                <Link to="/inspection" className={juicyNavLinkClass(inspectionActive, 'sky')}>
                  検収処理
                  {inspectionPendingCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="ml-1.5 rounded-full bg-sky-200 px-1.5 text-xs font-semibold tabular-nums text-sky-900"
                    >
                      {inspectionPendingCount}
                    </motion.span>
                  )}
                </Link>
              </JuicyNavLink>
              <JuicyButton
                variant="secondary"
                className="px-3 py-1.5 text-sm"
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
      </header>
      <main className="mx-auto max-w-7xl overflow-x-hidden px-4 py-6">
        <motion.div
          key={location.pathname}
          initial={pulling ? { x: '58vw', opacity: 0.35, rotate: 1.5 } : false}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.85 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}