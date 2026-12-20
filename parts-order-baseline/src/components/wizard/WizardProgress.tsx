import { useLocale } from '../../i18n/LocaleProvider';
import type { MessageKey } from '../../i18n/messages';

const STEP_KEYS: MessageKey[] = ['wizard.step1', 'wizard.step2', 'wizard.step3', 'wizard.step4', 'wizard.step5'];

export function WizardProgress({ current }: { current: number }) {
  const { t } = useLocale();
  return (
    <ol className="flex flex-wrap gap-2" aria-label={t('wizard.stepsAria')}>
      {STEP_KEYS.map((key, index) => {
        const stepNum = index + 1;
        const active = stepNum === current;
        const done = stepNum < current;
        return (
          <li
            key={key}
            className={`flex items-center gap-2 rounded border px-3 py-2 text-sm ${
              active
                ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900'
                : done
                  ? 'border-slate-300 bg-white text-slate-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}
            data-testid={`wizard-step-indicator-${stepNum}`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                active ? 'bg-blue-600 text-white' : done ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {stepNum}
            </span>
            {t(key)}
          </li>
        );
      })}
    </ol>
  );
}
