import { useCallback, useEffect, useRef } from 'react';
import { SHORTCUT_LAUNCH_DELAY_MS } from '../../lib/ui/shortcutLaunch';

export function ShortcutLaunchCutIn({
  icon,
  label,
  description,
  onComplete,
  onCancel,
}: {
  icon: string;
  label: string;
  description: string;
  onComplete: () => void;
  onCancel: () => void;
}) {
  const timerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const cancel = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onCancel();
  }, [onCancel]);

  useEffect(() => {
    finishedRef.current = false;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (finishedRef.current) return;
      finishedRef.current = true;
      onComplete();
    }, SHORTCUT_LAUNCH_DELAY_MS);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [cancel, onComplete]);

  return (
    <div
      className="shortcut-cutin-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 px-4 backdrop-blur-[2px]"
      data-testid="shortcut-loading-cut-in"
      role="status"
      aria-live="polite"
      onClick={cancel}
    >
      <div
        className="shortcut-cutin-card w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shortcut-cutin-motion">
          <div className="flex items-start gap-3">
            <span className="text-3xl" aria-hidden>
              {icon}
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold text-slate-900" data-testid="shortcut-loading-label">
                {label}システムを起動中…
              </p>
              <p className="mt-1 text-sm text-slate-600">{description}</p>
            </div>
          </div>
          <div
            className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100"
            data-testid="shortcut-loading-progress"
            aria-hidden
          >
            <div className="shortcut-progress-fill h-full w-full origin-left rounded-full bg-slate-700" />
          </div>
        </div>
        <button
          type="button"
          className="ui-press mt-4 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          data-testid="shortcut-loading-cancel"
          onClick={cancel}
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
