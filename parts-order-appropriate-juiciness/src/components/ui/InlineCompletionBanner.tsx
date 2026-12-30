import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { COMPLETION_BANNER_MS, enterTransition } from '../../lib/ui/motionTokens';
import { useLocale } from '../../i18n/LocaleProvider';

export function InlineCompletionBanner({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const fade = window.setTimeout(() => setVisible(false), COMPLETION_BANNER_MS);
    const close = window.setTimeout(onClose, COMPLETION_BANNER_MS + 180);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(close);
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: visible ? 1 : 0, y: 0 }}
      transition={enterTransition}
      className="flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900"
      role="status"
      aria-live="polite"
      data-testid="inline-completion-banner"
    >
      <svg
        className="tactile-check-in h-4 w-4 shrink-0 text-emerald-700"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="flex-1">{message}</p>
      <button
        type="button"
        className="tactile-press rounded px-1.5 text-emerald-800 hover:bg-emerald-100"
        onClick={onClose}
        aria-label={t('complete.close')}
      >
        ×
      </button>
    </motion.div>
  );
}

export function readCompletionNotice(state: unknown): string | null {
  if (!state || typeof state !== 'object') return null;
  const notice = (state as { completionNotice?: unknown }).completionNotice;
  return typeof notice === 'string' && notice.trim() ? notice : null;
}
