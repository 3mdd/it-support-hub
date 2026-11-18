import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Server, Lock, User as UserIcon, AlertCircle, ArrowRight, ArrowLeft, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const Login: React.FC = () => {
  const { user, login } = useAuth();
  const { t, language, toggleLanguage, isRtl } = useLanguage();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already authenticated, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError(t.auth.invalidCredentials);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const result = await login(username, password);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || t.auth.invalidCredentials);
    }
  };

  const handleQuickFill = (userVal: string) => {
    setUsername(userVal);
    setPassword('SupportHub@2026');
    setError(null);
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div
      className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Language Switcher in Corner */}
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-blue-400" />
          <span>{language === 'EN' ? 'العربية' : 'English'}</span>
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/25 mb-4">
            <Server className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">{t.app.brand}</h1>
          <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mt-1">
            {t.app.subtitle}
          </p>
          <p className="text-sm text-slate-400 mt-2 max-w-xs">{t.auth.signInSubtitle}</p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <h2 className="text-lg font-bold text-white mb-6">{t.auth.signInTitle}</h2>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t.auth.username}
              </label>
              <div className="relative">
                <div
                  className={`absolute inset-y-0 flex items-center pointer-events-none text-slate-500 ${
                    isRtl ? 'right-3' : 'left-3'
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t.auth.usernamePlaceholder}
                  dir="ltr"
                  className={`w-full h-10 rounded-xl bg-slate-900/80 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all ${
                    isRtl ? 'pr-9 pl-3 text-right' : 'pl-9 pr-3'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t.auth.password}
              </label>
              <div className="relative">
                <div
                  className={`absolute inset-y-0 flex items-center pointer-events-none text-slate-500 ${
                    isRtl ? 'right-3' : 'left-3'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  dir="ltr"
                  className={`w-full h-10 rounded-xl bg-slate-900/80 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all ${
                    isRtl ? 'pr-9 pl-3 text-right' : 'pl-9 pr-3'
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 mt-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              <span>{isSubmitting ? t.auth.loggingIn : t.auth.loginButton}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </form>

          {/* Quick-Fill Dev Accounts */}
          <div className="mt-8 pt-6 border-t border-slate-700/60">
            <p className="text-[11px] font-semibold text-slate-400 mb-3 text-center">
              {t.auth.quickFillTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('tariq')}
                className="px-2.5 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600/50 flex flex-col items-center gap-0.5 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-blue-400">tariq</span>
                <span className="text-[10px] text-slate-400">{t.auth.roleTechnician}</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('david')}
                className="px-2.5 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600/50 flex flex-col items-center gap-0.5 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-green-400">david</span>
                <span className="text-[10px] text-slate-400">{t.auth.roleApprover}</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="px-2.5 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600/50 flex flex-col items-center gap-0.5 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-purple-400">admin</span>
                <span className="text-[10px] text-slate-400">{t.auth.roleAdmin}</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('viewer')}
                className="px-2.5 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600/50 flex flex-col items-center gap-0.5 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-amber-400">viewer</span>
                <span className="text-[10px] text-slate-400">{t.auth.roleViewer}</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-500 text-center mt-3" dir="ltr">
              {t.auth.devHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
