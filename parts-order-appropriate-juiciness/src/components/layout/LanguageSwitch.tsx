import { useLocale } from '../../i18n/LocaleProvider';

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      className="inline-flex overflow-hidden rounded border border-slate-300 bg-white text-xs font-medium"
      role="group"
      aria-label={t('lang.switch')}
      data-testid="language-switch"
    >
      <button
        type="button"
        data-testid="language-ja"
        aria-pressed={locale === 'ja'}
        onClick={() => setLocale('ja')}
        className={`tactile-press px-2.5 py-1.5 ${locale === 'ja' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-50'}`}
      >
        {t('lang.ja')}
      </button>
      <button
        type="button"
        data-testid="language-en"
        aria-pressed={locale === 'en'}
        onClick={() => setLocale('en')}
        className={`tactile-press px-2.5 py-1.5 ${locale === 'en' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-50'}`}
      >
        {t('lang.en')}
      </button>
    </div>
  );
}
