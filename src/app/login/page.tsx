'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, UserCheck, UserPlus, AlertTriangle, RefreshCw } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@rakshak.gov.in');
  const [password, setPassword] = useState('RakshakAdmin@2026!');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Jaipur');
  const [role, setRole] = useState<'citizen' | 'volunteer'>('citizen');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, name, email, password, phone, city, role })
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error || 'Authentication failed');
        return;
      }
      const userRole = json.user?.role;
      if (userRole === 'admin' || userRole === 'coordinator') {
        router.push('/command-center');
      } else if (userRole === 'volunteer') {
        router.push('/volunteer');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Network error during authentication');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            RAKSHAK 2.0 Portal Sign In
          </h1>
          <p className="text-xs text-slate-500">
            Role-based access for Citizens, Volunteers, Response Coordinators &amp; Administrators.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg font-bold ${mode === 'login' ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950' : 'text-slate-500'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg font-bold ${mode === 'register' ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950' : 'text-slate-500'}`}
          >
            Register Citizen / Volunteer
          </button>
        </div>

        {mode === 'login' && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-[11px] space-y-1.5">
            <strong className="block text-amber-900 dark:text-amber-200">Demo Role Accounts (Click to Autofill):</strong>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => fillDemo('admin@rakshak.gov.in', 'RakshakAdmin@2026!')} className="px-2 py-1 rounded bg-slate-900 text-white font-bold">Admin</button>
              <button type="button" onClick={() => fillDemo('coordinator@rakshak.gov.in', 'Coordinator@2026!')} className="px-2 py-1 rounded bg-indigo-700 text-white font-bold">Coordinator</button>
              <button type="button" onClick={() => fillDemo('volunteer@rakshak.gov.in', 'Volunteer@2026!')} className="px-2 py-1 rounded bg-emerald-700 text-white font-bold">Volunteer</button>
              <button type="button" onClick={() => fillDemo('citizen@rakshak.in', 'Citizen@2026!')} className="px-2 py-1 rounded bg-amber-500 text-slate-950 font-bold">Citizen</button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {mode === 'register' && (
            <>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
              <div className="grid grid-cols-2 gap-2">
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
              </div>
              <select value={role} onChange={(e) => setRole(e.target.value as 'citizen' | 'volunteer')} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5">
                <option value="citizen">Citizen Account</option>
                <option value="volunteer">Volunteer Account</option>
              </select>
            </>
          )}

          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />

          <button type="submit" disabled={loading} className="w-full bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-black py-3 rounded-xl flex items-center justify-center gap-2">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : mode === 'login' ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
