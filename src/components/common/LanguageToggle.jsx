import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function LanguageToggle({ variant = 'default' }) {
  const { toggleLanguage, t } = useLanguage();
  const isLight = variant === 'light';

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t('switchLangAria')}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 ${
        isLight
          ? 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
          : 'border border-ivory-400 bg-white text-forest-800 hover:border-forest-300 hover:bg-forest-50'
      }`}
    >
      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{t('switchLang')}</span>
    </button>
  );
}
