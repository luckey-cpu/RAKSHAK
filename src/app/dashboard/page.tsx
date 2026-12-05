'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Mic,
  ShieldAlert,
  MapPin,
  CloudRain,
  Users,
  FileCheck,
  Bell,
  PhoneCall,
  ArrowRight,
  BarChart3
} from 'lucide-react';
import { useRealtimeEvents } from '@/lib/useRealtimeEvents';
import type { DisasterAlert, IncidentReport, NotificationItem } from '@/lib/types';

export default function CitizenDashboardPage() {
  const [user, setUser] = useState<{ name: string; role: string; city?: string } | null>(null);
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadDashboard = async () => {
    const [pRes, aRes, rRes] = await Promise.all([
      fetch('/api/profile'),
      fetch('/api/alerts?active=true'),
      fetch('/api/reports?limit=6')
    ]);
    const [pJson, aJson, rJson] = await Promise.all([pRes.json(), aRes.json(), rRes.json()]);
    if (pJson.authenticated && pJson.user) setUser(pJson.user);
    if (pJson.notifications) setNotifications(pJson.notifications);
    if (aJson.success) setAlerts(aJson.data);
    if (rJson.success) setReports(rJson.data);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [pRes, aRes, rRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/alerts?active=true'),
          fetch('/api/reports?limit=6')
        ]);
        const [pJson, aJson, rJson] = await Promise.all([pRes.json(), aRes.json(), rRes.json()]);
        if (!active) return;
        if (pJson.authenticated && pJson.user) setUser(pJson.user);
        if (pJson.notifications) setNotifications(pJson.notifications);
        if (aJson.success) setAlerts(aJson.data);
        if (rJson.success) setReports(rJson.data);
      } catch (e) {
        console.error('Failed to load citizen dashboard:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const { connected } = useRealtimeEvents((evt) => {
    if (evt.type !== 'connected') {
      loadDashboard();
    }
  });

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <LayoutDashboard className="w-4 h-4" />
                RAKSHAK 2.0 • Citizen Safety Dashboard
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${connected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                {connected ? '● Live' : 'Syncing'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {user ? `Welcome, ${user.name}` : 'Citizen Public Safety Hub'}
            </h1>
            <p className="text-xs text-slate-300">
              {user
                ? `Role: ${user.role.toUpperCase()} • Primary City: ${user.city || 'Jaipur'}`
                : 'Access voice reporting, Family SOS, nearby emergency services, disaster alerts, and live complaint tracking.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a href="tel:112" className="bg-red-600 hover:bg-red-700 text-white font-black px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4" /> Call 112
            </a>
            {!user ? (
              <Link href="/login" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs">
                Sign In / Register
              </Link>
            ) : (
              <Link href="/profile" className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs">
                My Profile
              </Link>
            )}
          </div>
        </div>

        {/* Quick Module Launcher */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { href: '/voice-assistant', title: 'AI Voice Assist', icon: <Mic className="w-5 h-5 text-amber-500" /> },
            { href: '/sos', title: 'Family SOS', icon: <ShieldAlert className="w-5 h-5 text-red-500" /> },
            { href: '/nearby', title: 'Nearby Services', icon: <MapPin className="w-5 h-5 text-emerald-500" /> },
            { href: '/alerts', title: 'Disaster Alerts', icon: <CloudRain className="w-5 h-5 text-cyan-500" /> },
            { href: '/volunteer', title: 'Volunteer Portal', icon: <Users className="w-5 h-5 text-indigo-500" /> },
            { href: '/analytics', title: 'Risk Heatmap', icon: <BarChart3 className="w-5 h-5 text-orange-500" /> }
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 transition flex flex-col items-start gap-2 shadow-sm"
            >
              {item.icon}
              <strong className="text-slate-900 dark:text-white">{item.title}</strong>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Disaster Alerts */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <CloudRain className="w-4 h-4 text-amber-500" /> Active Weather &amp; Disaster Alerts
              </h2>
              <Link href="/alerts" className="text-amber-500 font-bold hover:underline">All</Link>
            </div>
            {alerts.slice(0, 3).map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="font-black uppercase text-[10px] text-red-500">{a.severity}</span>
                  <span className="text-[10px] text-slate-400">{a.city}</span>
                </div>
                <strong className="text-slate-900 dark:text-white block">{a.title}</strong>
                <span className="text-[10px] text-slate-500 block">{a.sourceName}</span>
              </div>
            ))}
          </div>

          {/* Recent Reports */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-500" /> Recent Incident Records
              </h2>
              <Link href="/track" className="text-amber-500 font-bold hover:underline">Track</Link>
            </div>
            {reports.slice(0, 4).map((r) => (
              <Link
                key={r.id}
                href={`/track?id=${r.id}`}
                className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-amber-500 transition"
              >
                <div className="flex justify-between">
                  <span className="font-mono font-bold text-amber-500">{r.id}</span>
                  <span className="font-bold text-slate-500">{r.status}</span>
                </div>
                <strong className="text-slate-900 dark:text-white block mt-0.5 line-clamp-1">{r.title}</strong>
                <span className="text-[11px] text-slate-500">{r.location.city} • Priority {r.priorityScore}</span>
              </Link>
            ))}
          </div>

          {/* Notifications */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            <h2 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-indigo-500" /> Live Safety Notifications
            </h2>
            {notifications.slice(0, 4).map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">{n.title}</strong>
                <p className="text-slate-500">{n.message}</p>
              </div>
            ))}
            <Link href="/civic-report" className="inline-flex items-center gap-1 text-amber-500 font-bold pt-1 hover:underline">
              File New Civic Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
