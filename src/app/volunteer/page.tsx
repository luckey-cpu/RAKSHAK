'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  UserPlus,
  ClipboardList,
  ShieldAlert
} from 'lucide-react';
import { useRealtimeEvents } from '@/lib/useRealtimeEvents';
import type { RescueTask, UserRole, VolunteerProfile } from '@/lib/types';

export default function VolunteerPortalPage() {
  const [volunteers, setVolunteers] = useState<VolunteerProfile[]>([]);
  const [tasks, setTasks] = useState<RescueTask[]>([]);
  const [cityFilter, setCityFilter] = useState('All');
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  // Registration form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Jaipur');
  const [organization, setOrganization] = useState('');
  const [skillsText, setSkillsText] = useState('First Aid & CPR, Community Relief');
  const [resourcesText, setResourcesText] = useState('First Aid Kit');
  const [trainedForHazard, setTrainedForHazard] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [regSuccess, setRegSuccess] = useState('');

  // Coordinator task creation
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAddr, setTaskAddr] = useState('');
  const [taskRisk, setTaskRisk] = useState<RescueTask['riskLevel']>('low');
  const [assignError, setAssignError] = useState('');

  const refreshData = async (c: string) => {
    const q = c !== 'All' ? `?city=${encodeURIComponent(c)}` : '';
    const [vRes, tRes] = await Promise.all([fetch(`/api/volunteers${q}`), fetch(`/api/tasks${q}`)]);
    const vJson = await vRes.json();
    const tJson = await tRes.json();
    if (vJson.success) setVolunteers(vJson.data);
    if (tJson.success) setTasks(tJson.data);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const q = cityFilter !== 'All' ? `?city=${encodeURIComponent(cityFilter)}` : '';
        const [vRes, tRes, aRes] = await Promise.all([
          fetch(`/api/volunteers${q}`),
          fetch(`/api/tasks${q}`),
          fetch('/api/auth')
        ]);
        const [vJson, tJson, aJson] = await Promise.all([vRes.json(), tRes.json(), aRes.json()]);
        if (!active) return;
        if (vJson.success) setVolunteers(vJson.data);
        if (tJson.success) setTasks(tJson.data);
        if (aJson.authenticated) setUserRole(aJson.user?.role || null);
      } catch (e) {
        console.error('Failed to load volunteer portal:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, [cityFilter]);

  const { connected } = useRealtimeEvents((evt) => {
    if (evt.type === 'task:updated' || evt.type === 'volunteer:registered') {
      refreshData(cityFilter);
    }
  });

  const isCoordinator = userRole === 'coordinator' || userRole === 'admin';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistering(true);
    setRegSuccess('');
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          city,
          organization,
          skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
          resources: resourcesText.split(',').map((r) => r.trim()).filter(Boolean),
          trainedForHazard
        })
      });
      const json = await res.json();
      if (json.success) {
        setRegSuccess(`Registered ${json.data.name} to the RAKSHAK Volunteer Network.`);
        setName('');
        setPhone('');
        setEmail('');
        await refreshData(cityFilter);
      }
    } finally {
      setRegistering(false);
    }
  };

  const handleAssignTask = async (taskId: string, volunteerId: string) => {
    setAssignError('');
    if (!volunteerId) return;
    const res = await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, volunteerId })
    });
    const json = await res.json();
    if (!json.success) {
      setAssignError(json.error || 'Could not assign task');
      return;
    }
    await refreshData(cityFilter);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: taskTitle,
        description: taskDesc,
        category: 'Community Relief',
        city: cityFilter === 'All' ? 'Jaipur' : cityFilter,
        address: taskAddr,
        riskLevel: taskRisk
      })
    });
    const json = await res.json();
    if (json.success) {
      setTaskTitle('');
      setTaskDesc('');
      setTaskAddr('');
      await refreshData(cityFilter);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  RAKSHAK 2.0 • Volunteer &amp; Rescue Coordination
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${connected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                  {connected ? '● Real-time Sync' : 'Connecting...'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black">
                Community Volunteers, Verified NGOs &amp; Task Coordination
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Register citizen skills and relief resources. Only authorized Response Coordinators can assign tasks, with strict safety guardrails for high-risk hazards.
              </p>
            </div>
            {!isCoordinator && (
              <Link
                href="/login"
                className="shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-3 rounded-xl text-xs"
              >
                Coordinator / Staff Sign In
              </Link>
            )}
          </div>

          <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-700/60 text-xs text-amber-200 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Responder Safety Rule:</strong> Untrained citizen volunteers are strictly restricted to safe relief, water/ORS distribution, and shelter coordination. Never enter active fire, live electrical, or structural collapse zones—leave those to 112 / 101 / NDRF.
            </span>
          </div>
        </div>

        {/* City Filter */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-500">Filter City:</span>
          {['All', 'Jaipur', 'New Delhi', 'Mumbai'].map((c) => (
            <button
              key={c}
              onClick={() => setCityFilter(c)}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                cityFilter === c
                  ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {assignError && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-400 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{assignError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Task Board & Coordinator Controls */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-amber-500" />
                  Active Relief &amp; Coordination Tasks ({tasks.length})
                </h2>
                {isCoordinator && (
                  <span className="text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full">
                    Coordinator Assignment Enabled
                  </span>
                )}
              </div>

              {isCoordinator && (
                <form onSubmit={handleCreateTask} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <strong className="block text-slate-900 dark:text-white">Create New Relief Task</strong>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task title" required className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
                    <input type="text" value={taskAddr} onChange={(e) => setTaskAddr(e.target.value)} placeholder="Location / address" required className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="text" value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Safe task instructions..." required className="sm:col-span-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2" />
                    <select value={taskRisk} onChange={(e) => setTaskRisk(e.target.value as RescueTask['riskLevel'])} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2">
                      <option value="low">Low Risk (General Relief)</option>
                      <option value="medium">Medium Risk (Perimeter Support)</option>
                      <option value="high_restricted">Restricted Hazard (Trained Only)</option>
                    </select>
                  </div>
                  <button type="submit" className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold px-4 py-2 rounded-xl">
                    Add Task
                  </button>
                </form>
              )}

              <div className="space-y-3 text-xs">
                {tasks.map((task) => (
                  <div key={task.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            task.riskLevel === 'high_restricted'
                              ? 'bg-red-600 text-white'
                              : task.riskLevel === 'medium'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {task.riskLevel === 'high_restricted' ? 'Restricted Hazard' : `${task.riskLevel} Risk`}
                        </span>
                        <span className="text-slate-500">{task.city} • {task.category}</span>
                      </div>
                      <span className="font-bold text-amber-500">{task.status}</span>
                    </div>

                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{task.title}</h3>
                    <p className="text-slate-600 dark:text-slate-400">{task.description}</p>
                    <p className="text-[11px] text-slate-500">Location: {task.address}</p>

                    {task.assignedVolunteerName && (
                      <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        Assigned to: {task.assignedVolunteerName} (by {task.assignedBy})
                      </p>
                    )}

                    {isCoordinator && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
                        <select
                          defaultValue=""
                          onChange={(e) => handleAssignTask(task.id, e.target.value)}
                          className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5"
                        >
                          <option value="">Assign volunteer...</option>
                          {volunteers.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.name} ({v.trainedForHazard ? 'Hazard-Trained' : 'General'} • {v.availability})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Volunteers Directory */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h2 className="font-black text-lg text-slate-900 dark:text-white">
                Volunteer Profiles &amp; Resource Inventory ({volunteers.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {volunteers.map((v) => (
                  <div key={v.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <strong className="text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                          {v.name}
                          {v.verifiedOrg && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                        </strong>
                        <span className="text-[11px] text-slate-500 block">{v.organization} • {v.city}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${v.availability === 'available' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                        {v.availability.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300"><strong>Skills:</strong> {v.skills.join(', ')}</p>
                    <p className="text-slate-500"><strong>Resources:</strong> {v.resources.join(', ') || 'None listed'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Volunteer Registration Form */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 h-fit">
            <h2 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-500" />
              Volunteer Registration
            </h2>

            {regSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-400 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{regSuccess}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City *" required className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />
              <input type="text" value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organization / NGO (optional)" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />
              <input type="text" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Skills (comma-separated)" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />
              <input type="text" value={resourcesText} onChange={(e) => setResourcesText(e.target.value)} placeholder="Available Resources (e.g. First Aid Kit, Car)" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5" />

              <label className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input type="checkbox" checked={trainedForHazard} onChange={(e) => setTrainedForHazard(e.target.checked)} className="mt-0.5" />
                <span>I hold certified Civil Defence / Red Cross / NDRF emergency responder training.</span>
              </label>

              <button type="submit" disabled={registering} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 rounded-xl">
                {registering ? 'Registering...' : 'Join RAKSHAK Volunteer Network'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
