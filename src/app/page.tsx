'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  PhoneCall,
  ShieldAlert,
  Building2,
  Car,
  Search,
  MapPin,
  Mic,
  WifiOff,
  Users,
  CheckCircle2,
  ArrowRight,
  FileCheck,
  HeartPulse,
  CloudRain,
  BarChart3,
  LayoutDashboard
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import Call112Modal from '@/components/Call112Modal';

const DIRECT_HELPLINES = [
  { code: '112', name: 'Unified Emergency (ERSS)', dept: 'Police • Fire • Medical', accent: 'text-red-400' },
  { code: '108', name: 'Emergency Ambulance', dept: 'National Health Mission', accent: 'text-amber-400' },
  { code: '101', name: 'Fire & Rescue', dept: 'State Fire Services', accent: 'text-orange-400' },
  { code: '1091', name: 'Women Helpline', dept: '24x7 Distress Desk', accent: 'text-pink-400' },
  { code: '1098', name: 'Childline India', dept: 'Child Protection & Rescue', accent: 'text-sky-400' },
  { code: '1912', name: 'Electricity Faults', dept: 'State DISCOMs', accent: 'text-yellow-400' },
  { code: '1033', name: 'Highway Emergency', dept: 'NHAI Patrol & Towing', accent: 'text-emerald-400' }
];

export default function HomePage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [callModalOpen, setCallModalOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    if (q.toUpperCase().startsWith('RAK-') || /^\d{5}$/.test(q)) {
      router.push(`/track?id=${encodeURIComponent(q)}`);
    } else {
      router.push(`/directory?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* 1. ASYMMETRIC CIVIC HERO + LIVE HELPLINE DESK */}
      <section className="bg-[#0b1426] text-white border-b border-slate-800 py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Primary Citizen Actions & Lookup */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-700 px-3 py-1 rounded-md text-xs font-medium text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Indian Public Assistance &amp; Civic Safety Portal</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                RAKSHAK <span className="text-red-500 font-bold">रक्षक</span>
              </h1>
              <p className="text-lg sm:text-xl font-semibold text-amber-400">
                &ldquo;{t('brandTagline')}&rdquo;
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl pt-1">
                One practical portal for emergency dialing, road accident witness reports, municipal civic grievances, nearby hospitals, disaster advisories, and live resolution tracking across India.
              </p>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setCallModalOpen(true)}
                className="inline-flex items-center justify-center gap-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-xl shadow-md transition"
              >
                <PhoneCall className="w-5 h-5" />
                <span>Call 112 (Emergency)</span>
              </button>

              <Link
                href="/emergency"
                className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm py-3.5 px-5 rounded-xl border border-slate-700 transition"
              >
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Emergency Triage</span>
              </Link>

              <Link
                href="/voice-assistant"
                className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-sm py-3.5 px-5 rounded-xl border border-slate-700 transition"
              >
                <Mic className="w-4 h-4 text-amber-400" />
                <span>Bolkar Batao (Voice)</span>
              </Link>
            </div>

            {/* Search / Reference Lookup */}
            <div className="pt-2 max-w-2xl">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-[#070d1b] border border-slate-700 focus:border-amber-400 text-white rounded-xl pl-10 pr-24 py-3 text-sm outline-none transition placeholder-slate-500"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs transition"
                >
                  Search
                </button>
              </form>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-slate-400">
                <span>Try:</span>
                <button type="button" onClick={() => setSearchQuery('RAK-2026-84920')} className="text-amber-400 hover:underline font-mono">RAK-2026-84920</button>
                <button type="button" onClick={() => setSearchQuery('Pothole')} className="hover:text-white underline">Pothole</button>
                <button type="button" onClick={() => setSearchQuery('Hospital')} className="hover:text-white underline">Trauma Centers</button>
                <button type="button" onClick={() => setSearchQuery('1091')} className="hover:text-white underline">Women Helpline</button>
              </div>
            </div>
          </div>

          {/* Right: Direct Helpline Table */}
          <div className="lg:col-span-5 bg-[#070d1b] border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-white">Verified National Helplines</h2>
                <p className="text-[11px] text-slate-400">Tap any number to dial directly from your phone</p>
              </div>
              <Link href="/directory" className="text-xs font-semibold text-amber-400 hover:underline">
                All 14 →
              </Link>
            </div>

            <div className="divide-y divide-slate-800/80">
              {DIRECT_HELPLINES.map((item) => (
                <a
                  key={item.code}
                  href={`tel:${item.code}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/70 px-2 rounded-lg transition"
                >
                  <div>
                    <span className="text-xs font-semibold text-white block">{item.name}</span>
                    <span className="text-[11px] text-slate-400">{item.dept}</span>
                  </div>
                  <span className={`font-mono font-bold text-sm px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 ${item.accent}`}>
                    {item.code}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE PUBLIC SERVICES DIRECTORY */}
      <section className="py-12 bg-[#f7f8fa] dark:bg-[#070d1b] px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">
                Citizen Services
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                Emergency &amp; Civic Reporting Desk
              </h2>
            </div>
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-amber-400 hover:underline">
              <LayoutDashboard className="w-4 h-4" />
              <span>Open Citizen Dashboard</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Link href="/civic-report" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 rounded-xl p-5 transition flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Building2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span className="text-[11px] font-mono text-slate-400">01</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Report a Civic Issue</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  File pothole, streetlight, garbage, water leakage, open manhole, or live wire complaints with photos, GPS, and Family Assist.
                </p>
              </div>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                File Civic Report <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link href="/accident-report" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500 rounded-xl p-5 transition flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Car className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <span className="text-[11px] font-mono text-slate-400">02</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Accident Witness Report</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Fast bystander reporting with Good Samaritan Law (§ 134A) notice, injury flags, scene photos, and 112 dialing access.
                </p>
              </div>
              <span className="text-xs font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1">
                Submit Accident Report <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link href="/nearby" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 rounded-xl p-5 transition flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-mono text-slate-400">03</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Nearby Hospitals, Police &amp; Fire</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Locate government trauma centers, 108 ambulance hubs, police stations, fire stations, and shelters with distance sorting.
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                Find Nearby Help <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link href="/track" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl p-5 transition flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FileCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-[11px] font-mono text-slate-400">04</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Track Complaint &amp; Escalate</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Inspect 7-stage progress, SLA deadlines, Before &amp; After repair photos, supervisor escalation, and citizen feedback.
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
                Track Reference ID <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link href="/community-map" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 rounded-xl p-5 transition flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <MapPin className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                  <span className="text-[11px] font-mono text-slate-400">05</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Community Issue Map</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  View neighbourhood problem clusters on OpenStreetMap and upvote shared issues so ward engineers prioritize hotspots.
                </p>
              </div>
              <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1">
                Explore Map <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link href="/offline" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-500 rounded-xl p-5 transition flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <WifiOff className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                  <span className="text-[11px] font-mono text-slate-400">06</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Low-Network &amp; Offline Drafts</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Save complaint drafts locally when cellular data drops and sync to RAKSHAK once connectivity returns.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1">
                Open Offline Mode <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>

          {/* Secondary Public Safety & Response Modules */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Public Safety, Alerts &amp; Response Coordination
              </h3>
              <Link href="/about" className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
                About RAKSHAK →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <Link href="/voice-assistant" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-amber-500 transition flex items-start gap-2.5">
                <Mic className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-900 dark:text-white">Voice Intake</strong>
                  <span className="text-[11px] text-slate-500">HI / EN / Hinglish</span>
                </div>
              </Link>
              <Link href="/alerts" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 transition flex items-start gap-2.5">
                <CloudRain className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-900 dark:text-white">Disaster Alerts</strong>
                  <span className="text-[11px] text-slate-500">Weather &amp; Shelters</span>
                </div>
              </Link>
              <Link href="/sos" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-red-500 transition flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-900 dark:text-white">Family SOS</strong>
                  <span className="text-[11px] text-slate-500">Trusted Contacts</span>
                </div>
              </Link>
              <Link href="/volunteer" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition flex items-start gap-2.5">
                <Users className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-900 dark:text-white">Volunteers</strong>
                  <span className="text-[11px] text-slate-500">Relief &amp; Skills</span>
                </div>
              </Link>
              <Link href="/analytics" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-orange-500 transition flex items-start gap-2.5">
                <BarChart3 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-900 dark:text-white">Risk Heatmap</strong>
                  <span className="text-[11px] text-slate-500">Density &amp; Trends</span>
                </div>
              </Link>
              <Link href="/command-center" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-900 dark:text-white">Command</strong>
                  <span className="text-[11px] text-slate-500">Staff Operations</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. VERIFIED PUBLIC WORKS RESOLUTION RECORD */}
      <section className="py-12 bg-white dark:bg-[#0b1426] px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 bg-[#f7f8fa] dark:bg-[#070d1b] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Sample Field Verification Record
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Madhyam Marg Road Repair — Mansarovar, Jaipur
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Reference <code className="font-mono font-bold text-amber-600 dark:text-amber-400">RAK-2026-84920</code> • Jaipur Development Authority (Ward 42)
              </p>
            </div>
            <Link
              href="/track?id=RAK-2026-84920"
              className="bg-slate-900 dark:bg-emerald-600 hover:opacity-90 text-white font-bold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 shrink-0"
            >
              <span>Inspect Audit Timeline</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/sample-pothole-before.svg"
                  alt="Damaged Pothole Before Repair"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-red-600 dark:text-red-400">Before (12 Oct)</span>
                <span className="text-[11px] text-slate-500">Citizen Upload</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/sample-pothole-after.svg"
                  alt="Repaired Road After Patching"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">After (14 Oct)</span>
                <span className="text-[11px] text-slate-500">JDA Field Inspection</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white block mb-1">Engineer Resolution Note:</strong>
            &ldquo;Ward 42 repair team inspected the road on 14 Oct. Asphalt patch work and leveling completed. Inspected by JDA junior engineer.&rdquo;
          </div>
        </div>
      </section>

      <Call112Modal isOpen={callModalOpen} onClose={() => setCallModalOpen(false)} />
    </div>
  );
}
