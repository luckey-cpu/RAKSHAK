'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { User, CheckCircle2, LogOut, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function ProfilePage() {
  const { language, setLanguage, accessibility, setContrast, setFontSize } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Jaipur');
  const [role, setRole] = useState('citizen');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/profile');
        const json = await res.json();
        if (!active) return;
        if (json.authenticated && json.user) {
          setAuthenticated(true);
          setName(json.user.name || '');
          setEmail(json.user.email || '');
          setPhone(json.user.phone || '');
          setCity(json.user.city || 'Jaipur');
          setRole(json.user.role || 'citizen');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, city })
    });
    const json = await res.json();
    if (json.success) setSaved(true);
  };

  if (loading) {
    return <div className="flex-1 p-12 text-center text-xs text-slate-500">Loading profile...</div>;
  }

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black">User Profile &amp; Preferences</h1>
              <p className="text-xs text-slate-400">
                {authenticated ? `Signed in as ${email} (${role.toUpperCase()})` : 'Guest mode — sign in to sync your profile across devices'}
              </p>
            </div>
          </div>
          {authenticated ? (
            <button
              onClick={async () => {
                await fetch('/api/auth', { method: 'DELETE' });
                setAuthenticated(false);
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          ) : (
            <Link href="/login" className="bg-amber-500 text-slate-950 text-xs font-black px-4 py-2 rounded-xl">
              Sign In
            </Link>
          )}
        </div>

        {authenticated && (
          <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-base text-slate-900 dark:text-white">Account Details</h2>
              <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                <ShieldCheck className="w-4 h-4" /> Role: {role}
              </span>
            </div>

            {saved && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-400 text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Profile updated successfully.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Primary City" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5" />
              <input type="email" value={email} disabled className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 opacity-70" />
            </div>

            <button type="submit" className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-black px-5 py-2.5 rounded-xl">
              Save Profile
            </button>
          </form>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
          <h2 className="font-black text-base text-slate-900 dark:text-white">Accessibility &amp; Language Settings</h2>
          <div className="flex flex-wrap gap-3">
            {(['en', 'hi', 'hinglish'] as const).map((l) => (
              <button key={l} onClick={() => setLanguage(l)} className={`px-4 py-2 rounded-xl font-bold ${language === l ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950' : 'bg-slate-100 dark:bg-slate-800'}`}>
                {l === 'en' ? 'English' : l === 'hi' ? 'हिंदी' : 'Hinglish'}
              </button>
            ))}
            <button onClick={() => setContrast(accessibility.contrast === 'high' ? 'normal' : 'high')} className="px-4 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800">
              Contrast: {accessibility.contrast.toUpperCase()}
            </button>
            {(['normal', 'large', 'xlarge'] as const).map((sz) => (
              <button key={sz} onClick={() => setFontSize(sz)} className={`px-3 py-2 rounded-xl font-bold ${accessibility.fontSize === sz ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'}`}>
                Text: {sz}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
