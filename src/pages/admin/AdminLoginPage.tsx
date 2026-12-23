import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export function AdminLoginPage() {
  const { isAuthenticated, authConfig, login, loginDemo } = useAuth();
  const { siteContent } = useData();
  const navigate = useNavigate();

  const [username, setUsername] = useState(authConfig.expectedUsername);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoQuickSignIn = () => {
    setError('');
    try {
      loginDemo();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login unavailable.');
    }
  };

  return (
    <>
      <SeoHead
        title={`Admin Login | ${siteContent.businessName}`}
        description="Sign in to manage services, categories, CSV imports, and website content."
      />
      <div className="flex min-h-screen flex-col justify-center bg-slate-100 px-4 py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Public Website</span>
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-md sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-white">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold text-slate-900">
                  Admin Dashboard Login
                </h1>
                <p className="text-xs text-slate-500">{siteContent.businessName}</p>
              </div>
            </div>

            {authConfig.isDemoMode ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Local Demo Authentication Mode</span>
                </div>
                <p className="mt-1.5">
                  No backend auth server is attached in this local-first build. Demo sessions are stored in browser <code>sessionStorage</code> (60-minute expiry) and are <strong>not production-grade security</strong>. Configure <code>VITE_ADMIN_PASSWORD_HASH</code> in <code>.env.local</code> or attach a real backend (e.g. Supabase Auth) for production.
                </p>
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>SHA-256 environment-configured verification active.</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="admin-user" className="block text-xs font-bold text-slate-700">
                  Username
                </label>
                <input
                  id="admin-user"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-navy-700 focus:bg-white focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="admin-pass" className="block text-xs font-bold text-slate-700">
                  {authConfig.isDemoMode ? 'Demo Passphrase (min 4 chars)' : 'Password'}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authConfig.isDemoMode ? 'Enter any 4+ char demo passphrase' : 'Enter password'}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-navy-700 focus:bg-white focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
              >
                {submitting ? 'Verifying...' : 'Sign In to Admin'}
              </button>
            </form>

            {authConfig.isDemoMode && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={handleDemoQuickSignIn}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  Enter Demo Admin Session ({authConfig.expectedUsername})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
