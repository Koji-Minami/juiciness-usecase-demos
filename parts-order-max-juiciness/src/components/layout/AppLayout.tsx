import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { FooterMarquee, LabChrome } from '../lab/LabChrome';
import { JuicyButton, juicyNavLinkClass, JuicyNavLink } from '../../lib/ui/JuicyButton';
import { useJuicinessLab } from '../../lib/ui/lab/juicinessLabContext';
import { Specimen, specimenAttr } from '../../lib/ui/Specimen';
import { useSelectThenNavigate } from '../../lib/ui/selectThenNavigate';
import { useOrders } from '../../context/OrderContext';
import { useLocale } from '../../i18n/LocaleProvider';
import { LanguageSwitch } from './LanguageSwitch';

export function AppLayout() {
  const { orders, resetDemoData } = useOrders();
  const location = useLocation();
  const { pulling } = useSelectThenNavigate();
  const lab = useJuicinessLab();
  const { t } = useLocale();
  const inspectionPendingCount = orders.filter((o) => o.status === '検収待ち').length;

  const newActive = location.pathname === '/orders/new';
  const listActive = !newActive && (location.pathname === '/' || location.pathname.startsWith('/orders/'));
  const inspectionActive = location.pathname.startsWith('/inspection');

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <Specimen
          category="注意の競合"
          name="ヘッダーシマー"
          harm="常時流れる光沢が作業領域の上で主張する"
          className="juicy-header-band border-b border-white/60"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
              <p className="text-xs font-medium tracking-wide text-slate-500">{t('app.company')}</p>
              <h1 className="text-lg font-bold text-slate-900">
                <span
                  className="juicy-logo-wobble mr-1 inline-block"
                  {...specimenAttr('注意の競合', 'ロゴの微回転', 'ブランド表示が絶えず揺れて注意を奪う')}
                >
                  ⚙
                </span>
                {t('app.product')}
                <span className="ml-2 inline-flex items-center rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-md shadow-violet-500/30">
                  Max Juiciness
                </span>
                <span
                  className="juicy-live-dot ml-2 inline-block h-2.5 w-2.5 rounded-full bg-rose-500"
                  {...specimenAttr('注意の競合', 'カーソル追従キラキラ', '操作対象以外が常に視界で動く')}
                />
              </h1>
            </motion.div>
            <nav className="flex flex-wrap items-center gap-2">
              <LanguageSwitch />
              <JuicyNavLink active={listActive}>
                <Link to="/" className={juicyNavLinkClass(listActive, 'slate')}>
                  {t('nav.list')}
                </Link>
              </JuicyNavLink>
              <JuicyNavLink active={newActive}>
                <Link to="/orders/new" className={juicyNavLinkClass(newActive, 'blue')}>
                  {t('nav.new')}
                </Link>
              </JuicyNavLink>
              <JuicyNavLink active={inspectionActive}>
                <Link to="/inspection" className={juicyNavLinkClass(inspectionActive, 'sky')}>
                  {t('nav.inspection')}
                  {inspectionPendingCount > 0 && (
                    <span
                      className="juicy-badge-bounce ml-1.5 rounded-full bg-sky-200 px-1.5 text-xs font-semibold tabular-nums text-sky-900"
                      {...specimenAttr('注意の競合', '通知バッジの跳ね', '件数バッジが常時跳ねて視線を奪う')}
                    >
                      {inspectionPendingCount}
                    </span>
                  )}
                </Link>
              </JuicyNavLink>
              {lab.submitStreak >= 3 && (
                <Specimen
                  category="報酬のインフレ"
                  name="連続申請トロフィー"
                  harm="日常の申請回数を過剰な達成演出で褒める"
                  as="span"
                  className="rounded-full border border-amber-400 bg-amber-100 px-2 py-1 text-xs font-bold text-amber-950"
                >
                  {t('lab.streak', { count: lab.submitStreak })}
                </Specimen>
              )}
              <JuicyButton
                variant="secondary"
                className="px-3 py-1.5 text-sm"
                {...specimenAttr('重みの均一化', '危険操作も同じ跳ね', '初期化ボタンも承認と同じホバー跳ねと祝福確認になる')}
                onClick={() => {
                  void lab.askCelebrationConfirm(t('confirm.resetTitle'), t('confirm.resetBody')).then((ok) => {
                    if (!ok) return;
                    resetDemoData();
                    window.location.href = '/';
                  });
                }}
              >
                {t('nav.reset')}
              </JuicyButton>
            </nav>
          </div>
        </Specimen>
      </header>
      <main className="mx-auto max-w-7xl overflow-x-hidden px-4 py-6 pb-28">
        <motion.div
          key={location.pathname}
          initial={pulling ? { x: '58vw', opacity: 0.35, rotate: 1.5 } : false}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.85 }}
        >
          <Outlet />
        </motion.div>
      </main>
      <FooterMarquee />
      <LabChrome />
    </div>
  );
}
