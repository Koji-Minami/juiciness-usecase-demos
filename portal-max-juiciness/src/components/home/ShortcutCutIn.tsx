import { motion } from 'motion/react';

/** やりすぎ演出: 業務アプリ押下時の派手なカットイン。 */
export function ShortcutCutIn({ appLabel }: { appLabel: string }) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-slate-950/80"
      data-testid="shortcut-cut-in"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-fuchsia-600 to-transparent"
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      />
      <motion.div
        className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-cyan-400 to-transparent"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      />
      <motion.div
        className="relative z-10 -rotate-6 rounded-xl border-4 border-yellow-300 bg-gradient-to-r from-violet-700 via-rose-500 to-amber-400 px-8 py-6 text-center shadow-[0_0_40px_rgba(250,204,21,0.8)]"
        initial={{ scale: 0.2, rotate: -24, y: 80 }}
        animate={{ scale: 1, rotate: -6, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
      >
        <p className="text-xs font-black tracking-[0.4em] text-yellow-100">CUT IN</p>
        <p className="mt-1 text-3xl font-black text-white drop-shadow-lg" data-testid="shortcut-cut-in-label">
          {appLabel}
        </p>
        <p className="mt-1 text-sm font-bold text-yellow-50">起動準備中…</p>
      </motion.div>
    </motion.div>
  );
}
