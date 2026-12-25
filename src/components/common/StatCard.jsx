export default function StatCard({ icon: Icon, label, value, hint, tone = 'forest' }) {
  const tones = {
    forest: 'bg-forest-50 text-forest-700',
    saffron: 'bg-saffron-50 text-saffron-600',
    slate: 'bg-slateink-50 text-slateink-600',
    blue: 'bg-blue-50 text-blue-600',
  };

  return (
    <div className="card-surface flex items-start justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slateink-400">{label}</p>
        <p className="mt-1.5 truncate font-display text-2xl font-bold text-slateink-900">{value}</p>
        {hint && <p className="mt-1 text-xs text-slateink-500">{hint}</p>}
      </div>
      {Icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone] || tones.forest}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
