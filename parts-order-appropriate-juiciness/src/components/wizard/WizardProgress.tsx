import { useEffect, useState } from 'react';
import { useLocale } from '../../i18n/LocaleProvider';
import type { MessageKey } from '../../i18n/messages';

const STEP_KEYS: MessageKey[] = ['wizard.step1', 'wizard.step2', 'wizard.step3', 'wizard.step4', 'wizard.step5'];

export function WizardProgress({ current }: { current: number }) {
  const { t } = useLocale();
  const [seen, setSeen] = useState(current);
  const changed = seen !== current;
  useEffect(() => {
    setSeen(current);
  }, [current]);

  const ratio = current / STEP_KEYS.length;

  return (
    <div>
      <div className="mb-2 h-0.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <div className="tactile-progress-line h-full w-full bg-blue-600" style={{ transform: `scaleX(${ratio})` }} />
      </div>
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
                  ? `border-blue-600 bg-blue-50 font-semibold text-blue-950 ring-2 ring-blue-600/20 ${changed ? 'tactile-step-current-enter' : ''}`
                  : done
                    ? 'border-slate-300 bg-white text-slate-700'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
              data-testid={`wizard-step-indicator-${stepNum}`}
              data-current-step={active ? 'true' : undefined}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  active ? 'bg-blue-600 text-white' : done ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {done ? <CheckIcon /> : stepNum}
              </span>
              {t(key)}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
