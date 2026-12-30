import { LOADING_MS } from '../../lib/ui/motionTokens';
import { useLocale } from '../../i18n/LocaleProvider';

export function NowLoadingCutin({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  const { t } = useLocale();
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/15">
      <div
        className="w-full max-w-xs rounded-lg border border-slate-200 bg-white px-5 py-4"
        style={{ boxShadow: 'var(--tactile-shadow-raised)' }}
        role="status"
        aria-live="polite"
        data-testid="now-loading-cutin"
        data-loading-duration-ms={String(LOADING_MS)}
      >
        <p className="text-sm font-medium text-slate-900">{reduced ? t('loading.processing') : title}</p>
        {subtitle && !reduced && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="tactile-loading-bar h-full w-full bg-blue-600" />
        </div>
      </div>
    </div>
  );
}
