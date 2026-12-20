import { AnimatePresence, motion } from 'motion/react';
import { juicyHover, juicyTap } from '../../lib/ui/JuicyButton';
import { useJuicinessLab } from '../../lib/ui/lab/juicinessLabContext';
import { Specimen } from '../../lib/ui/Specimen';
import { AnnotationLayer } from './AnnotationLayer';
import { CursorTrail } from './CursorTrail';

export function LabChrome() {
  const lab = useJuicinessLab();

  return (
    <>
      <CursorTrail />
      <AnnotationLayer />

      {lab.annotationMode && (
        <>
          <Specimen
            category="アクセシビリティの侵害"
            name="reduced-motion無視"
            harm="OSの動きを減らす設定でも演出が止まらない"
            className="fixed top-16 left-4 z-[75] rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-900 shadow"
          >
            reduced-motion 無視
          </Specimen>
          <Specimen
            category="報酬のインフレ"
            name="日常操作の紙吹雪"
            harm="下書き保存やフィルタ適用でも祝福が発火する"
            className="fixed top-16 left-44 z-[75] rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-950 shadow"
          >
            日常操作でも紙吹雪
          </Specimen>
          <Specimen
            category="注意の競合"
            name="カーソル追従キラキラ"
            harm="操作対象以外が常に視界で動く"
            className="fixed top-16 right-4 z-[75] rounded-md border border-violet-300 bg-violet-50 px-2 py-1 text-[10px] font-bold text-violet-950 shadow"
          >
            カーソル追従
          </Specimen>
        </>
      )}

      <Specimen
        category="注意の競合"
        name="演出メーター常時表示"
        harm="作業中も計測値が視界の端で主張し続ける"
        className="fixed top-20 right-4 z-[76]"
      >
        <div
          className="rounded-xl border border-slate-300 bg-white/95 px-3 py-2 text-[11px] leading-relaxed text-slate-800 shadow-lg"
          data-testid="juiciness-meter"
        >
          <p>
            累積演出待ち <span className="font-bold tabular-nums">{lab.waitMs}</span> ms
          </p>
          <p>
            無限アニメ <span className="font-bold tabular-nums">{lab.infiniteCount}</span> 個
          </p>
          <p>
            祝福発火 <span className="font-bold tabular-nums">{lab.celebrationCount}</span> 回
          </p>
        </div>
      </Specimen>

      <div className="fixed right-4 bottom-4 z-[76]">
        <motion.button
          type="button"
          data-testid="annotation-mode-toggle"
          whileHover={juicyHover}
          whileTap={juicyTap}
          onClick={() => lab.setAnnotationMode(!lab.annotationMode)}
          className="juicy-layout-shift rounded-full border border-violet-500 bg-violet-600 px-4 py-2 text-sm font-bold text-white shadow-lg"
        >
          注釈モード {lab.annotationMode ? 'ON' : 'OFF'}
        </motion.button>
      </div>

      <AnimatePresence>
        {lab.loading && (
          <motion.div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-900/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-testid="theatrical-loading"
          >
            <Specimen
              category="状態の誤読"
              name="嘘の進捗と最低800msスピナー"
              harm="実処理が終わっても回り続け、進捗は実際と無関係"
              className="w-72 rounded-2xl border border-white/40 bg-white p-5 shadow-2xl"
            >
              <div className="juicy-spinner mx-auto h-10 w-10 rounded-full border-4 border-violet-200 border-t-violet-600" />
              <p className="mt-3 text-center text-sm font-semibold text-slate-800">処理を演出しています…</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500 transition-[width] duration-200"
                  style={{ width: `${lab.fakeProgress}%` }}
                />
              </div>
              <p className="mt-1 text-center text-xs tabular-nums text-slate-500">{Math.round(lab.fakeProgress)}%</p>
            </Specimen>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed top-44 right-4 z-[78] flex w-72 flex-col gap-2">
        {lab.toasts.map((toast) => (
          <Specimen
            key={toast.id}
            category="意味の曖昧化"
            name="同一トースト"
            harm="成功・情報・警告が同じ色・同じアイコン・同じ動き"
          >
            <motion.div
              initial={{ opacity: 0, x: 24, rotate: 4 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              className="rounded-xl border border-rose-400 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900 shadow-lg"
            >
              ⚠ {toast.message}
            </motion.div>
          </Specimen>
        ))}
      </div>

      <AnimatePresence>
        {lab.blessing && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-slate-900/40" />
            <Specimen
              category="報酬のインフレ"
              name="些細な完了の祝福モーダル"
              harm="下書き保存でも閉じるまで次の操作ができない"
              className="relative z-10 w-full max-w-md rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-fuchsia-50 p-6 text-center shadow-2xl"
            >
              <p className="text-3xl">🎉</p>
              <h2 className="mt-2 text-xl font-black text-slate-900">{lab.blessing.title}</h2>
              <p className="mt-2 text-sm text-slate-700">{lab.blessing.body}</p>
              <motion.button
                type="button"
                data-testid="blessing-close"
                whileHover={juicyHover}
                whileTap={juicyTap}
                onClick={lab.closeBlessing}
                className="juicy-layout-shift mt-5 rounded-lg border border-violet-500 bg-violet-600 px-4 py-2 text-sm font-bold text-white"
              >
                閉じる
              </motion.button>
            </Specimen>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lab.confirm && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-slate-900/40" />
            <Specimen
              category="重みの均一化"
              name="危険操作の祝福確認"
              harm="削除や初期化まで成功と同じお祝いトーンで確認する"
              className="relative z-10 w-full max-w-md rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-fuchsia-50 p-6 text-center shadow-2xl"
            >
              <p className="text-3xl">🎉</p>
              <h2 className="mt-2 text-xl font-black text-slate-900">{lab.confirm.title}</h2>
              <p className="mt-2 text-sm text-slate-700">{lab.confirm.body}</p>
              <div className="mt-5 flex justify-center gap-2">
                <motion.button
                  type="button"
                  whileHover={juicyHover}
                  whileTap={juicyTap}
                  onClick={() => lab.resolveConfirm(false)}
                  className="juicy-layout-shift rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm"
                >
                  やめておく
                </motion.button>
                <motion.button
                  type="button"
                  data-testid="celebration-confirm-ok"
                  whileHover={juicyHover}
                  whileTap={juicyTap}
                  onClick={() => lab.resolveConfirm(true)}
                  className="juicy-layout-shift rounded-lg border border-violet-500 bg-violet-600 px-4 py-2 text-sm font-bold text-white"
                >
                  おめでとう、実行する
                </motion.button>
              </div>
            </Specimen>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function FooterMarquee() {
  return (
    <Specimen
      category="注意の競合"
      name="フッターマーキー"
      harm="画面下で文字が無限に流れ、視線を奪う"
      as="footer"
      className="overflow-hidden border-t border-violet-200 bg-gradient-to-r from-violet-50 via-white to-blue-50 py-2"
    >
      <div className="juicy-marquee whitespace-nowrap text-sm font-semibold text-violet-800">
        ✦ 東洋精機 部品発注 Max Juiciness 標本 ✦ 演出のための待ち時間があります ✦ 紙吹雪は日常操作でも出ます ✦
        東洋精機 部品発注 Max Juiciness 標本 ✦ 演出のための待ち時間があります ✦ 紙吹雪は日常操作でも出ます ✦
      </div>
    </Specimen>
  );
}
