import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserCheck, Store, Mail, Lock, User, Phone, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isFirebaseConfigured } from '../lib/firebase';
import type { UserRole } from '../types';

export const AuthPage: React.FC = () => {
  const { registerUser, loginUser, loginWithGoogle, loginDemo } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        if (!name.trim()) throw new Error('Please enter your full name.');
        const u = await registerUser({ name, email, phone, password, role });
        navigate(u.role === 'seller' ? '/admin' : redirectTo);
      } else {
        const u = await loginUser(email, password);
        navigate(u.role === 'seller' ? '/admin' : redirectTo);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      const u = await loginWithGoogle(role);
      navigate(u.role === 'seller' ? '/admin' : redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = (demoRole: UserRole) => {
    loginDemo(demoRole);
    navigate(demoRole === 'seller' ? '/admin' : redirectTo);
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-stretch lg:px-8">
      {/* Left: Brand Panel */}
      <div className="flex flex-col justify-between rounded-3xl bg-[#0D0D10] p-8 text-white lg:w-5/12">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8F550] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0D0D10]">
            <Sparkles className="h-3.5 w-3.5" />
            YuKart Account
          </span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight">
            Sign in to Shop Drops or Run Your Store
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#B8B8C8]">
            Buyers can save their bag, track orders, and check out in seconds via UPI. Sellers can
            upload multi-image apparel listings with auto Product IDs and offers.
          </p>
        </div>

        <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#C8F550]">
            Quick Demo Access
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={() => handleDemo('buyer')}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#C8F550] px-4 py-2.5 text-xs font-extrabold text-[#0D0D10] transition hover:bg-[#b8eb38]"
            >
              <UserCheck className="h-4 w-4" />
              Instant Buyer Demo Login
            </button>
            <button
              type="button"
              onClick={() => handleDemo('seller')}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-transparent px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
            >
              <Store className="h-4 w-4 text-[#FF5A36]" />
              Instant Seller / Admin Demo Login
            </button>
          </div>
        </div>
      </div>

      {/* Right: Auth Form */}
      <div className="flex-1 rounded-3xl border border-[#E6E0D6] bg-white p-8 shadow-xs">
        {/* Tabs */}
        <div className="flex rounded-full bg-[#F3EFE8] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-full py-2 text-xs font-bold uppercase tracking-wider transition ${
              mode === 'login' ? 'bg-[#1A1816] text-white' : 'text-[#6B6257]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-full py-2 text-xs font-bold uppercase tracking-wider transition ${
              mode === 'register' ? 'bg-[#1A1816] text-white' : 'text-[#6B6257]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4A433C]">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${
                      role === 'buyer'
                        ? 'border-[#1A1816] bg-[#1A1816] text-white'
                        : 'border-[#DDD6CB] text-[#4A433C]'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    Buyer / Shopper
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${
                      role === 'seller'
                        ? 'border-[#1A1816] bg-[#1A1816] text-white'
                        : 'border-[#DDD6CB] text-[#4A433C]'
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    Seller / Admin
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8175]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full rounded-xl border border-[#DDD6CB] py-2.5 pr-4 pl-10 text-sm focus:border-[#1A1816] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8175]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-[#DDD6CB] py-2.5 pr-4 pl-10 text-sm focus:border-[#1A1816] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8175]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#DDD6CB] py-2.5 pr-4 pl-10 text-sm focus:border-[#1A1816] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4A433C]">Password</label>
            <div className="relative">
              <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8175]" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full rounded-xl border border-[#DDD6CB] py-2.5 pr-4 pl-10 text-sm focus:border-[#1A1816] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#1A1816] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#332E29] disabled:opacity-50"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'register'
                ? 'Create YuKart Account'
                : 'Sign In'}
          </button>
        </form>

        {/* Google Sign-In */}
        <div className="mt-5 border-t border-[#EFEAE2] pt-5">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#DDD6CB] bg-white py-2.5 text-xs font-semibold text-[#1A1816] transition hover:bg-[#FAF8F5]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google {isFirebaseConfigured ? '' : '(Requires Firebase Key)'}
          </button>
        </div>
      </div>
    </div>
  );
};
