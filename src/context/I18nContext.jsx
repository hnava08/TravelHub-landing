import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(() => localStorage.getItem('travelhub_locale') || 'es');

  const setLanguage = useCallback((next) => {
    setLocale(next);
    localStorage.setItem('travelhub_locale', next);
  }, []);

  const t = useCallback((key, vars) => {
    const dict = translations[locale];
    const fallback = translations.es;
    let value;
    if (dict?.[key] !== undefined) value = dict[key];
    else {
      const nested = key.split('.').reduce((acc, part) => acc?.[part], dict);
      if (nested !== undefined) value = nested;
      else if (fallback?.[key] !== undefined) value = fallback[key];
      else {
        const nestedFallback = key.split('.').reduce((acc, part) => acc?.[part], fallback);
        value = nestedFallback !== undefined ? nestedFallback : key;
      }
    }

    if (typeof value === 'string' && vars) {
      return value.replace(/\{(\w+)\}/g, (_, part) => (vars[part] != null ? String(vars[part]) : `{${part}}`));
    }

    return value;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLanguage, t }), [locale, setLanguage, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n debe usarse dentro de I18nProvider');
  return ctx;
}
