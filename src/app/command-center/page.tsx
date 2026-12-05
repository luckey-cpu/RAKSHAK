'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  RefreshCw,
  LogOut,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  Upload,
  X,
  Users
} from 'lucide-react';
import DynamicLeafletMap, { type MapMarkerItem } from '@/components/DynamicLeafletMap';
import { useRealtimeEvents } from '@/lib/useRealtimeEvents';
import type { IncidentReport, OfficialGovStatus, ReportStatus, AuditLogEntry } from '@/lib/types';

interface CommandStats {
  total: number;
  submitted: number;
  underReview: number;
  verified: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  closed: number;
  critical: number;
  accidents: number;
  overdue: number;
  escalated: number;
}

const ALL_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
  'Rejected'
];

export default function CommandCenterPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [stats, setStats] = useState<CommandStats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);

  // Assignment / update modal
  const [activeReport, setActiveReport] = useState<IncidentReport | null>(null);
  const [editStatus, setEditStatus] = useState<ReportStatus>('Verified');
  const [editGovStatus, setEditGovStatus] = useState<OfficialGovStatus>('Ready for Dispatch / Verification');
  const [editDept, setEditDept] = useState('');
  const [editTeam, setEditTeam] = useState('');
  const [editOfficer, setEditOfficer] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [resolutionPhoto, setResolutionPhoto] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCommandData = async () => {
    const [rRes, sRes] = await Promise.all([fetch('/api/reports'), fetch('/api/admin/stats')]);
    const [rJson, sJson] = await Promise.all([rRes.json(), sRes.json()]);
    if (rJson.success) setReports(rJson.data);
    if (sJson.success) {
      setStats(sJson.stats);
      setAuditLogs(sJson.auditLogs || []);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth');
        const json = await res.json();
        if (!active) return;
        if (json.authenticated && ['admin', 'coordinator'].includes(json.user?.role)) {
          setAuthorized(true);
          setUser(json.user);
          await loadCommandData();
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const { connected, lastEvent } = useRealtimeEvents((evt) => {
    if (authorized && ['report:created', 'report:updated', 'report:escalated'].includes(evt.type)) {
      loadCommandData();
    }
  });

  const openModal = (rep: IncidentReport) => {
    setActiveReport(rep);
    setEditStatus(rep.status);
    setEditGovStatus(rep.officialGovStatus);
    setEditDept(rep.assignedDepartment || '');
    setEditTeam(rep.assignedTeam || '');
    setEditOfficer(rep.assignedOfficer || '');
    setResolutionNote(rep.resolutionNote || '');
    setResolutionPhoto(rep.resolutionPhotos?.[0] || '');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const json = await res.json();
    if (json.success) setResolutionPhoto(json.url);
    else alert(json.error || 'Upload failed');
  };

  const handleSave = async () => {
    if (!activeReport) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/reports/${activeReport.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          officialGovStatus: editGovStatus,
          assignedDepartment: editDept || undefined,
          assignedTeam: editTeam || undefined,
          assignedOfficer: editOfficer || undefined,
          resolutionNote: resolutionNote || undefined,
          resolutionPhotos: resolutionPhoto ? [resolutionPhoto] : undefined
        })
      });
      const json = await res.json();
      if (json.success) {
        setActiveReport(null);
        await loadCommandData();
      } else {
        alert(json.error || 'Update failed');
      }
    } finally {
      setSaving(false);
    }
  };

  if (authChecking) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-xs text-slate-500">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Checking Command Center authorization...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-xl">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            Authorized Command Center Access Required
          </h1>
          <p className="text-xs text-slate-500">
            Only authenticated Administrators and Response Coordinators can assign teams or update official incident statuses.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <Link href="/login" className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs">
              Sign In as Admin / Coordinator
            </Link>
            <Link href="/admin" className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-5 py-2.5 rounded-xl text-xs">
              Legacy Admin Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filtered = reports.filter((r) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return !['Resolved', 'Closed', 'Rejected'].includes(r.status);
    if (statusFilter === 'escalated') return Boolean(r.escalated);
    return r.status === statusFilter;
  });

  const mapMarkers: MapMarkerItem[] = filtered
    .filter((r) => typeof r.location.lat === 'number' && typeof r.location.lng === 'number')
    .map((r) => ({
      id: r.id,
      lat: r.location.lat as number,
      lng: r.location.lng as number,
      title: `${r.id}: ${r.title}`,
      subtitle: `${r.location.address}, ${r.location.city}`,
      badge: `${r.status} • Score ${r.priorityScore}`,
      color: r.urgency === 'critical' ? 'red' : r.status === 'Resolved' || r.status === 'Closed' ? 'emerald' : 'amber'
    }));

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${connected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                {connected ? '● Live SSE Stream Connected' : 'Connecting...'}
              </span>
              <span className="text-xs text-slate-400">
                Operator: {user?.name} ({user?.role})
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-2">
              RAKSHAK 2.0 Live Emergency Command Center
            </h1>
            {lastEvent && lastEvent.type !== 'connected' && (
              <p className="text-[11px] text-amber-400 mt-1">
                Last Live Event: {lastEvent.type} at {new Date(lastEvent.timestamp).toLocaleTimeString()}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/analytics" className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl">
              Risk Heatmap
            </Link>
            <Link href="/volunteer" className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Teams &amp; Volunteers
            </Link>
            <button onClick={loadCommandData} className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button
              onClick={async () => {
                await fetch('/api/auth', { method: 'DELETE' });
                setAuthorized(false);
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-center">
            {[
              { label: 'Total', value: stats.total, color: 'text-slate-900 dark:text-white' },
              { label: 'Submitted', value: stats.submitted, color: 'text-amber-500' },
              { label: 'Verified', value: stats.verified, color: 'text-cyan-500' },
              { label: 'Assigned', value: stats.assigned, color: 'text-indigo-500' },
              { label: 'In Progress', value: stats.inProgress, color: 'text-blue-500' },
              { label: 'Resolved', value: stats.resolved, color: 'text-emerald-500' },
              { label: 'Closed', value: stats.closed, color: 'text-slate-500' },
              { label: 'Overdue / Esc.', value: `${stats.overdue} / ${stats.escalated}`, color: 'text-red-500' }
            ].map((card) => (
              <div key={card.label} className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">{card.label}</span>
                <strong className={`text-xl font-black ${card.color}`}>{card.value}</strong>
              </div>
            ))}
          </div>
        )}

        {/* Map + Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-500" />
              Live Incident Map ({mapMarkers.length} geolocated)
            </h2>
            <DynamicLeafletMap
              markers={mapMarkers}
              selectedId={selectedMapId}
              onSelectMarker={setSelectedMapId}
              heightClassName="h-[420px]"
            />
          </div>

          <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                7-Stage Response Queue ({filtered.length})
              </h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active (Open) Only</option>
                <option value="escalated">Escalated Only</option>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1 text-xs">
              {filtered.map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => setSelectedMapId(rep.id)}
                  className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                    selectedMapId === rep.id
                      ? 'border-amber-500 bg-amber-50/40 dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-amber-500">{rep.id}</span>
                      <span className="font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px]">
                        Score {rep.priorityScore}
                      </span>
                      {rep.escalated && (
                        <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Escalated
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(rep);
                      }}
                      className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold px-3 py-1 rounded-lg"
                    >
                      Assign / Update
                    </button>
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white mt-1">{rep.title}</p>
                  <p className="text-slate-500 text-[11px]">
                    {rep.status} • {rep.location.address}, {rep.location.city} • Team: {rep.assignedTeam || rep.assignedDepartment || 'Unassigned'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Audit Stream */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Command Audit Log
          </h3>
          {auditLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex justify-between gap-3">
              <span><strong className="text-amber-500 font-mono">{log.action}</strong>: {log.details}</span>
              <span className="text-[10px] text-slate-400 shrink-0">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* Assignment Modal */}
        {activeReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-3xl p-6 max-w-xl w-full space-y-4 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-mono font-bold text-amber-500">{activeReport.id}</span>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">{activeReport.title}</h3>
                </div>
                <button onClick={() => setActiveReport(null)} className="p-1 text-slate-400"><X className="w-5 h-5" /></button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Response Status (7-Stage)</label>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as ReportStatus)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2">
                    {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Authority Status</label>
                  <select value={editGovStatus} onChange={(e) => setEditGovStatus(e.target.value as OfficialGovStatus)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2">
                    <option value="Stored on RAKSHAK (Citizen Record)">Stored on RAKSHAK (Citizen Record)</option>
                    <option value="Ready for Dispatch / Verification">Ready for Dispatch / Verification</option>
                    <option value="Forwarded to Local Civic Authority">Forwarded to Local Civic Authority</option>
                    <option value="Action Initiated by Local Ward">Action Initiated by Local Ward</option>
                    <option value="Resolved by Civic Body">Resolved by Civic Body</option>
                  </select>
                </div>
                <input type="text" value={editDept} onChange={(e) => setEditDept(e.target.value)} placeholder="Assigned Department" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
                <input type="text" value={editTeam} onChange={(e) => setEditTeam(e.target.value)} placeholder="Response Team (e.g. Ward 42 Rapid Unit)" className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
                <input type="text" value={editOfficer} onChange={(e) => setEditOfficer(e.target.value)} placeholder="Assigned Officer" className="sm:col-span-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
                <textarea rows={2} value={resolutionNote} onChange={(e) => setResolutionNote(e.target.value)} placeholder="Official resolution / dispatch note..." className="sm:col-span-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>

              <div className="flex items-center gap-3">
                <label className="bg-emerald-600 text-white font-bold px-3 py-2 rounded-xl cursor-pointer flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload After Photo</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {resolutionPhoto && <span className="text-emerald-500 font-semibold">✓ Photo attached</span>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setActiveReport(null)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Status & Assignment'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
