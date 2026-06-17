import { useI18n } from '../context/I18nContext';
import './LangToggle.css';

export default function LangToggle({ className = '' }) {
  const { locale, setLanguage } = useI18n();

  return (
    <div className={`lang-toggle ${className}`.trim()}>
      <button
        type="button"
        className={locale === 'es' ? 'active' : ''}
        onClick={() => setLanguage('es')}
        aria-pressed={locale === 'es'}
      >
        ES
      </button>
      <button
        type="button"
        className={locale === 'en' ? 'active' : ''}
        onClick={() => setLanguage('en')}
        aria-pressed={locale === 'en'}
      >
        EN
      </button>
    </div>
  );
}
