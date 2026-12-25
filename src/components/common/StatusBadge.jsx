import { useLanguage } from '../../context/LanguageContext';

const STATUS_STYLES = {
  new: 'bg-saffron-100 text-saffron-700 ring-1 ring-saffron-200',
  confirmed: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
  completed: 'bg-forest-100 text-forest-700 ring-1 ring-forest-200',
  cancelled: 'bg-red-50 text-red-700 ring-1 ring-red-200',
};

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const key = `status_${status}`;
  return (
    <span className={`badge-pill ${STATUS_STYLES[status] || STATUS_STYLES.new}`}>
      {t(key)}
    </span>
  );
}
