'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, CheckCircle2, Lock, PhoneCall, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl space-y-3">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            About RAKSHAK 2.0
          </span>
          <h1 className="text-3xl sm:text-4xl font-black">
            Har Mushkil Mein, Aapke Saath.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
            RAKSHAK 2.0 is an AI-assisted public safety, civic grievance, and emergency support platform built for citizens across India—connecting voice-first reporting, verified national helplines, family SOS, volunteer coordination, and municipal resolution tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Public Safety Commitments
            </h2>
            <ul className="space-y-2 text-slate-600 dark:text-slate-300">
              <li>• <strong>112 First:</strong> Immediate life-safety calls always route directly to India&apos;s unified 112 ERSS helpline.</li>
              <li>• <strong>Human-in-the-Loop AI:</strong> AI voice parsing prepares drafts for citizen review and never independently dispatches emergency vehicles.</li>
              <li>• <strong>Good Samaritan Law (§ 134A):</strong> Bystanders assisting road accident victims are legally protected under the Motor Vehicles (Amendment) Act.</li>
              <li>• <strong>Honest Data Labeling:</strong> Sample demonstration hotspots and reference disaster feeds are clearly distinguished from live citizen submissions.</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-500" />
              Privacy &amp; Architecture
            </h2>
            <ul className="space-y-2 text-slate-600 dark:text-slate-300">
              <li>• <strong>Consent-Gated GPS:</strong> Location coordinates are never shared in Family SOS or civic reports without explicit user consent.</li>
              <li>• <strong>PII Protection:</strong> Reporter phone numbers and emails are redacted from public tracking endpoints and restricted to authorized staff.</li>
              <li>• <strong>Role-Based Access Control:</strong> Distinct permissions for Citizens, Volunteers, Response Coordinators, and Administrators.</li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-2">
              <a href="tel:112" className="bg-red-600 text-white font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5" /> Dial 112
              </a>
              <Link href="/dashboard" className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5">
                Open Citizen Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
