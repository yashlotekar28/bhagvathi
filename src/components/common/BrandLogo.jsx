import { useLanguage } from '../../context/LanguageContext';

export default function BrandLogo({ compact = false, light = false }) {
  const { t } = useLanguage();
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${
          light ? 'bg-white/15 ring-1 ring-white/25' : 'bg-forest-700'
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M18 5C11.5 10.5 8.5 17 8.5 22.5C8.5 27.747 12.753 32 18 32C23.247 32 27.5 27.747 27.5 22.5C27.5 17 24.5 10.5 18 5Z"
            fill="#EEF5F1"
          />
          <path
            d="M18 11C14.5 15 12.5 19.2 12.5 23C12.5 26.038 14.962 28.5 18 28.5C21.038 28.5 23.5 26.038 23.5 23C23.5 19.2 21.5 15 18 11Z"
            fill="#F0A01F"
          />
          <path d="M18 14.5V28" stroke="#1B4332" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`block font-display text-lg font-bold tracking-tight ${
            light ? 'text-white' : 'text-forest-800'
          }`}
        >
          {t('brandName')}
        </span>
        {!compact && (
          <span
            className={`block text-[10px] font-semibold uppercase tracking-[0.14em] ${
              light ? 'text-forest-200' : 'text-saffron-600'
            }`}
          >
            {t('brandTagline')}
          </span>
        )}
      </div>
    </div>
  );
}
