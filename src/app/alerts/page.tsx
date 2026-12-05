'use client';

import React, { useEffect, useState } from 'react';
import {
  CloudRain,
  Sun,
  Waves,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  Clock,
  PhoneCall,
  PlusCircle,
  CheckCircle2
} from 'lucide-react';
import { useRealtimeEvents } from '@/lib/useRealtimeEvents';
import type { DisasterAlert } from '@/lib/types';

export default function DisasterAlertsPage() {
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [city, setCity] = useState('All');
  const [showArchived, setShowArchived] = useState(false);
  const [isStaff, setIsStaff] = useState(false);

  // Staff broadcast form
  const [showPublish, setShowPublish] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCity, setNewCity] = useState('Jaipur');
  const [newState, setNewState] = useState('Rajasthan');
  const [newType, setNewType] = useState<DisasterAlert['type']>('heavy_rain');
  const [newSeverity, setNewSeverity] = useState<DisasterAlert['severity']>('warning');
  const [newSource, setNewSource] = useState('IMD / DDMA Official Bulletin');
  const [newDesc, setNewDesc] = useState('');
  const [publishing, setPublishing] = useState(false);

  const loadAlerts = async (selectedCity: string, includeArchived: boolean) => {
    const params = new URLSearchParams();
    if (selectedCity !== 'All') params.set('city', selectedCity);
    if (!includeArchived) params.set('active', 'true');
    const res = await fetch(`/api/alerts?${params.toString()}`);
    const json = await res.json();
    if (json.success) setAlerts(json.data);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [alertsRes, authRes] = await Promise.all([
          fetch(`/api/alerts?${city !== 'All' ? `city=${encodeURIComponent(city)}&` : ''}${!showArchived ? 'active=true' : ''}`),
          fetch('/api/auth')
        ]);
        const alertsJson = await alertsRes.json();
        const authJson = await authRes.json();
        if (!active) return;
        if (alertsJson.success) setAlerts(alertsJson.data);
        if (authJson.authenticated && ['admin', 'coordinator'].includes(authJson.user?.role)) {
          setIsStaff(true);
        }
      } catch (e) {
        console.error('Failed to load disaster alerts:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, [city, showArchived]);

  const { connected } = useRealtimeEvents((evt) => {
    if (evt.type === 'alert:created') {
      loadAlerts(city, showArchived);
    }
  });

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: newType,
          severity: newSeverity,
          title: newTitle,
          description: newDesc,
          city: newCity,
          state: newState,
          sourceName: newSource,
          affectedAreas: [newCity],
          guidance: ['Stay indoors or move to nearest verified relief shelter.', 'Dial 1078 (NDRF) or 112 in immediate danger.']
        })
      });
      const json = await res.json();
      if (json.success) {
        setShowPublish(false);
        setNewTitle('');
        setNewDesc('');
        await loadAlerts(city, showArchived);
      } else {
        alert(json.error || 'Unable to publish alert.');
      }
    } finally {
      setPublishing(false);
    }
  };

  const getTypeIcon = (t: DisasterAlert['type']) => {
    if (t === 'flood') return <Waves className="w-5 h-5 text-cyan-400" />;
    if (t === 'heatwave') return <Sun className="w-5 h-5 text-amber-400" />;
    if (t === 'heavy_rain') return <CloudRain className="w-5 h-5 text-blue-400" />;
    return <AlertTriangle className="w-5 h-5 text-orange-400" />;
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                RAKSHAK 2.0 • Smart Disaster Alert System
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${connected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                {connected ? '● Live Feed Active' : 'Connecting...'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black">
              Flood, Rain, Heatwave &amp; Severe Weather Alerts
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Location-based disaster bulletins with verified source attribution, shelter locations, preparedness checklists, and alert history.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="tel:1078"
              className="bg-red-600 hover:bg-red-700 text-white font-black px-4 py-3 rounded-xl text-xs flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Dial 1078 NDRF / 112</span>
            </a>
            {isStaff && (
              <button
                type="button"
                onClick={() => setShowPublish(!showPublish)}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-3 rounded-xl text-xs flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Publish Official Alert</span>
              </button>
            )}
          </div>
        </div>

        {/* Publish form for Coordinators/Admins */}
        {showPublish && isStaff && (
          <form onSubmit={handlePublish} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-amber-500/40 shadow-sm space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Publish Verified Disaster Bulletin</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={newType} onChange={(e) => setNewType(e.target.value as DisasterAlert['type'])} className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2">
                <option value="heavy_rain">Heavy Rainfall</option>
                <option value="flood">Flood</option>
                <option value="heatwave">Heatwave</option>
                <option value="severe_weather">Severe Weather</option>
                <option value="cyclone">Cyclone</option>
              </select>
              <select value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as DisasterAlert['severity'])} className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2">
                <option value="emergency">Emergency</option>
                <option value="warning">Warning</option>
                <option value="watch">Watch</option>
                <option value="advisory">Advisory</option>
              </select>
              <input type="text" value={newCity} onChange={(e) => setNewCity(e.target.value)} placeholder="City" required className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Alert Headline" required className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
              <input type="text" value={newSource} onChange={(e) => setNewSource(e.target.value)} placeholder="Official Source (e.g. IMD / NDMA)" required className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
            </div>
            <textarea rows={2} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Alert details & affected zones..." required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
            <input type="hidden" value={newState} onChange={(e) => setNewState(e.target.value)} />
            <button type="submit" disabled={publishing} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl">
              {publishing ? 'Broadcasting...' : 'Broadcast Live Alert'}
            </button>
          </form>
        )}

        {/* Filter Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-500">Location:</span>
            {['All', 'Jaipur', 'New Delhi', 'Mumbai', 'Bengaluru'].map((c) => (
              <button
                key={c}
                onClick={() => setCity(c)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  city === c
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            <span>Include Alert History (Archived)</span>
          </label>
        </div>

        {/* Alert Cards */}
        <div className="space-y-5">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white dark:bg-slate-900 rounded-3xl p-6 border shadow-sm space-y-4 ${
                alert.severity === 'emergency'
                  ? 'border-red-500'
                  : alert.severity === 'warning'
                  ? 'border-amber-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-900 text-white shrink-0">
                    {getTypeIcon(alert.type)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          alert.severity === 'emergency'
                            ? 'bg-red-600 text-white'
                            : alert.severity === 'warning'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {alert.city}, {alert.state}
                      </span>
                      {!alert.active && (
                        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
                          Archived History
                        </span>
                      )}
                      {alert.isSampleReference && (
                        <span className="text-[10px] bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded font-semibold">
                          Reference Feed Sample
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                      {alert.title}
                    </h2>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 space-y-0.5 shrink-0">
                  <p className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{alert.sourceName}</span>
                  </p>
                  <p className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Updated: {new Date(alert.issuedAt).toLocaleString()}</span>
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {alert.description}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-500">Affected Zones:</span>
                {alert.affectedAreas.map((area) => (
                  <span key={area} className="bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full text-[11px]">
                    {area}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <strong className="text-slate-900 dark:text-white block">Preparedness &amp; Safety Guidance</strong>
                  <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                    {alert.guidance.map((g, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <strong className="text-slate-900 dark:text-white block">Verified Relief Shelters</strong>
                  {alert.shelters.length === 0 ? (
                    <p className="text-slate-500">No active evacuation shelter activated for this archived advisory.</p>
                  ) : (
                    <div className="space-y-2">
                      {alert.shelters.map((s) => (
                        <div key={s.name} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <strong className="text-slate-900 dark:text-white block">{s.name}</strong>
                          <span className="text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-red-500" /> {s.address}
                          </span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">
                            Capacity: {s.capacity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
