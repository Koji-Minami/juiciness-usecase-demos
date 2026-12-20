const STEPS = ['新規起票', '項目入力', '資料添付', '回付先選択', '最終確認'] as const;

export function WizardProgress({ current }: { current: number }) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="発注申請ステップ">
      {STEPS.map((label, index) => {
        const stepNum = index + 1;
        const active = stepNum === current;
        const done = stepNum < current;
        return (
          <li
            key={label}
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
            {label}
          </li>
        );
      })}
    </ol>
  );
}

export { STEPS as WIZARD_STEP_LABELS };