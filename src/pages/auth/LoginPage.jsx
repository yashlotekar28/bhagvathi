import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, Shield, UserCheck } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import LanguageToggle from '../../components/common/LanguageToggle';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { isSupabaseConfigured } from '../../lib/supabase';

const DEMO_ACCOUNTS = [
  { label: 'roleMainAdmin', name: 'Bhagvathi Owner', email: 'admin@bhagvathi.in', pw: 'admin123', badge: 'forest' },
  { label: 'roleSubadmin', name: 'Rahul Sharma (/s/rahul)', email: 'rahul@bhagvathi.in', pw: 'rahul123', badge: 'saffron' },
  { label: 'roleSubadmin', name: 'Priya Verma (/s/priya)', email: 'priya@bhagvathi.in', pw: 'priya123', badge: 'saffron' },
];

export default function LoginPage() {
  const { signIn } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (loginEmail, loginPw) => {
    setError('');
    setSubmitting(true);
    try {
      const profile = await signIn(loginEmail, loginPw);
      navigate(profile.role === 'main_admin' ? '/admin' : '/subadmin', { replace: true });
    } catch (err) {
      setError(err.message || t('loginError'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-forest-50 via-ivory-100 to-saffron-50/60 px-4 py-8">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('backToStore')}</span>
        </Link>
        <LanguageToggle />
      </div>

      <div className="mx-auto my-auto w-full max-w-md py-8">
        <div className="card-surface p-7 sm:p-8">
          <BrandLogo />
          <h1 className="mt-5 font-display text-2xl font-bold text-slateink-900">
            {t('loginTitle')}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slateink-500">
            {t('loginSubtitle')}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="loginEmail" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('emailLabel')}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink-400" />
                <input
                  id="loginEmail"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-9"
                  placeholder="name@bhagvathi.in"
                />
              </div>
            </div>

            <div>
              <label htmlFor="loginPassword" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('passwordLabel')}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink-400" />
                <input
                  id="loginPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-9"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 ring-1 ring-red-200">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? t('signingIn') : t('signInBtn')}
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="mt-6 border-t border-ivory-200 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slateink-400">
                {t('demoAccountsTitle')}
              </p>
              <p className="mt-0.5 text-xs text-slateink-500">{t('demoAccountsNote')}</p>
              <div className="mt-3 space-y-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pw);
                      performLogin(acc.email, acc.pw);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-left transition hover:border-forest-300 hover:bg-forest-50"
                  >
                    <div className="flex items-center gap-2.5">
                      {acc.badge === 'forest' ? (
                        <Shield className="h-4 w-4 text-forest-700" aria-hidden="true" />
                      ) : (
                        <UserCheck className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                      )}
                      <div>
                        <p className="text-xs font-bold text-slateink-900">{acc.name}</p>
                        <p className="text-[11px] text-slateink-500">{acc.email}</p>
                      </div>
                    </div>
                    <span
                      className={`badge-pill text-[10px] ${
                        acc.badge === 'forest'
                          ? 'bg-forest-100 text-forest-700'
                          : 'bg-saffron-100 text-saffron-700'
                      }`}
                    >
                      {t(acc.label)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
