import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  displayStoredText,
  formatRoleWithName,
  intlTag,
  labelDomain,
  resolveInitialLocale,
  translate,
  translateUtilMessage,
  writeStoredLocale,
} from './locale';
import type { Locale, MessageKey } from './messages';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  label: (value: string) => string;
  displayText: (text: string) => string;
  translateError: (message: string) => string;
  formatRole: (role: string, name?: string) => string;
  formatYen: (amount: number) => string;
  formatDate: (iso: string) => string;
  formatDateTime: (iso: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => resolveInitialLocale());

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    writeStoredLocale(next);
  };

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translate(locale, 'app.docTitle');
  }, [locale]);

  const value = useMemo<LocaleContextValue>(() => {
    const tag = intlTag(locale);
    return {
      locale,
      setLocale,
      t: (key, vars) => translate(locale, key, vars),
      label: (value) => labelDomain(locale, value),
      displayText: (text) => displayStoredText(locale, text),
      translateError: (message) => translateUtilMessage(locale, message),
      formatRole: (role, name) => formatRoleWithName(locale, role, name),
      formatYen: (amount) => new Intl.NumberFormat(tag, { style: 'currency', currency: 'JPY' }).format(amount),
      formatDate: (iso) => {
        if (!iso) return '—';
        return new Intl.DateTimeFormat(tag, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
      },
      formatDateTime: (iso) => {
        if (!iso) return '—';
        return new Intl.DateTimeFormat(tag, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(iso));
      },
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
