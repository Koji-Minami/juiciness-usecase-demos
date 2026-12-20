import { motion } from 'motion/react';
import { useLocale } from '../../i18n/LocaleProvider';
import type { MessageKey } from '../../i18n/messages';
import { specimenAttr } from '../../lib/ui/Specimen';

const STEP_KEYS: MessageKey[] = ['wizard.step1', 'wizard.step2', 'wizard.step3', 'wizard.step4', 'wizard.step5'];

export function WizardProgress({ current }: { current: number }) {
  const { t } = useLocale();
  const honest = ((current - 1) / (STEP_KEYS.length - 1)) * 100;
  const lying = current >= STEP_KEYS.length ? 100 : 90;

  return (
    <div className="space-y-3">
      <div
        className="h-2 overflow-hidden rounded-full bg-slate-200/80 shadow-inner"
        {...specimenAttr('状態の誤読', '嘘の進捗バー', '実際の進捗と無関係に90%まで速く進んで止まる')}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-blue-600 shadow-sm"
          initial={{ width: '8%' }}
          animate={{ width: `${Math.max(lying, honest)}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </div>
      <ol className="flex flex-wrap gap-2" aria-label={t('wizard.stepsAria')}>
        {STEP_KEYS.map((key, index) => {
          const stepNum = index + 1;
          const active = stepNum === current;
          const done = stepNum < current;
          return (
            <motion.li
              key={key}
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
              className={`juicy-layout-shift flex items-center gap-2 rounded-lg border px-3 py-2 text-sm shadow-sm ${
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
              {t(key)}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

export { STEP_KEYS as WIZARD_STEP_LABELS };
