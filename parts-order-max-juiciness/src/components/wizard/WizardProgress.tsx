import { motion } from 'motion/react';

const STEPS = ['新規起票', '項目入力', '資料添付', '回付先選択', '最終確認'] as const;

export function WizardProgress({ current }: { current: number }) {
  const progress = ((current - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="space-y-3">
      <div className="h-2 overflow-hidden rounded-full bg-slate-200/80 shadow-inner">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-blue-600 shadow-sm"
          initial={false}
          animate={{ width: `${Math.max(8, progress)}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </div>
      <ol className="flex flex-wrap gap-2" aria-label="発注申請ステップ">
        {STEPS.map((label, index) => {
          const stepNum = index + 1;
          const active = stepNum === current;
          const done = stepNum < current;
          return (
            <motion.li
              key={label}
              layout
              initial={false}
              animate={
                active
                  ? { scale: [1.04, 1.1, 1.04], y: [-2, -6, -2] }
                  : { scale: 1, y: 0 }
              }
              transition={
                active
                  ? { duration: 1.15, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 400, damping: 24 }
              }
              whileHover={active ? { scale: 1.12 } : { y: -6, scale: 1.08, rotate: -1.5 }}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm shadow-sm ${
                active
                  ? 'border-blue-500 bg-gradient-to-r from-blue-600 to-violet-600 font-semibold text-white shadow-lg shadow-violet-500/40 ring-2 ring-fuchsia-300/70'
                  : done
                    ? 'border-slate-300 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50'
                    : 'border-slate-200 bg-slate-50/80 text-slate-500 hover:border-violet-300 hover:bg-violet-50'
              }`}
              data-testid={`wizard-step-indicator-${stepNum}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  active
                    ? 'bg-white text-blue-700 shadow-md'
                    : done
                      ? 'bg-slate-700 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {done ? '✓' : stepNum}
              </span>
              {label}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

export { STEPS as WIZARD_STEP_LABELS };