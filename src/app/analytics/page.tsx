'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, MapPin, AlertTriangle, Info } from 'lucide-react';
import DynamicLeafletMap, { type MapMarkerItem } from '@/components/DynamicLeafletMap';

interface HeatmapPoint {
  id: string;
  title: string;
  category: string;
  type: 'civic' | 'accident';
  urgency: string;
  priorityScore: number;
  status: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  createdAt: string;
  isSampleData: boolean;
}

interface AnalyticsData {
  totalReports: number;
  accidentsCount: number;
  criticalCount: number;
  resolvedCount: number;
  overdueCount: number;
  byCategory: Record<string, number>;
  byCity: Record<string, number>;
  heatmapPoints: HeatmapPoint[];
  trendBuckets: Array<{ label: string; count: number }>;
}

export default function AnalyticsHeatmapPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [category, setCategory] = useState('All');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const params = new URLSearchParams({ timeframe });
      if (category !== 'All') params.set('category', category);
      try {
        const res = await fetch(`/api/analytics?${params.toString()}`);
        const json = await res.json();
        if (active && json.success) setData(json.data);
      } catch (e) {
        console.error('Failed to load analytics:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, [category, timeframe]);

  const markers: MapMarkerItem[] = (data?.heatmapPoints || []).map((pt) => ({
    id: pt.id,
    lat: pt.lat,
    lng: pt.lng,
    title: `${pt.title} (${pt.id})`,
    subtitle: `${pt.address}, ${pt.city} • ${pt.category}`,
    badge: `Priority ${pt.priorityScore}/100 • ${pt.urgency.toUpperCase()}`,
    color: pt.type === 'accident' || pt.urgency === 'critical' ? 'red' : 'amber',
    weight: pt.priorityScore,
    isSample: pt.isSampleData
  }));

  const maxBucket = Math.max(1, ...(data?.trendBuckets.map((b) => b.count) || [1]));

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-3">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" />
            RAKSHAK 2.0 • Geographic Risk Heatmap &amp; Analytics
          </span>
          <h1 className="text-2xl sm:text-4xl font-black">
            Incident Density Map &amp; Trend Analytics
          </h1>
          <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 text-xs text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              <strong>Transparency Notice:</strong> This dashboard visualizes actual submitted reports alongside clearly labeled demonstration seed hotspots. Historical incident density does <strong>not</strong> predict future emergencies.
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-500">Category:</span>
            {['All', 'Accident', 'Electric', 'Pothole', 'Manhole', 'Water'].map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  category === c
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg capitalize font-bold ${
                  timeframe === tf
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-500'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        {data && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Filtered Incidents</span>
              <strong className="text-2xl font-black text-slate-900 dark:text-white">{data.totalReports}</strong>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-red-500 block">Road Accidents</span>
              <strong className="text-2xl font-black text-red-500">{data.accidentsCount}</strong>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-amber-500 block">Critical Hazards</span>
              <strong className="text-2xl font-black text-amber-500">{data.criticalCount}</strong>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-emerald-500 block">Resolved / Closed</span>
              <strong className="text-2xl font-black text-emerald-500">{data.resolvedCount}</strong>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-orange-500 block">Overdue SLA</span>
              <strong className="text-2xl font-black text-orange-500">{data.overdueCount}</strong>
            </div>
          </div>
        )}

        {/* Heatmap + Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500" />
                Geographic Risk Density Overlay ({markers.length} plotted zones)
              </h2>
              <span className="text-[11px] text-slate-500">Circle radius &amp; color reflect reported priority</span>
            </div>
            <DynamicLeafletMap
              markers={markers}
              mode="heatmap"
              selectedId={selectedId}
              onSelectMarker={setSelectedId}
              heightClassName="h-[440px]"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-5 text-xs">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">
                {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Report Distribution
              </h3>
              <div className="space-y-2.5">
                {(data?.trendBuckets || []).map((b) => (
                  <div key={b.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">{b.label}</span>
                      <span className="font-bold text-amber-500">{b.count}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-red-500 rounded-full"
                        style={{ width: `${Math.round((b.count / maxBucket) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Top Reported Categories
              </h3>
              {Object.entries(data?.byCategory || {}).map(([cat, count]) => (
                <div key={cat} className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="truncate pr-2">{cat}</span>
                  <strong className="text-amber-500">{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
