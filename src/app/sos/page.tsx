'use client';

import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  Users,
  Plus,
  Trash2,
  MapPin,
  CheckCircle2,
  Send,
  AlertTriangle
} from 'lucide-react';
import Call112Modal from '@/components/Call112Modal';
import type { SosAlert, TrustedContact } from '@/lib/types';

export default function FamilySosPage() {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [sosHistory, setSosHistory] = useState<SosAlert[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [adding, setAdding] = useState(false);

  // SOS state
  const [message, setMessage] = useState('URGENT: I need help right now. Please reach me or call 112.');
  const [shareLocation, setShareLocation] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [triggering, setTriggering] = useState(false);
  const [latestSos, setLatestSos] = useState<SosAlert | null>(null);
  const [sosError, setSosError] = useState('');
  const [callModalOpen, setCallModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cRes, sRes] = await Promise.all([fetch('/api/contacts'), fetch('/api/sos')]);
        const cJson = await cRes.json();
        const sJson = await sRes.json();
        if (!active) return;
        if (cJson.success) setContacts(cJson.data);
        if (sJson.success) setSosHistory(sJson.data);
      } catch (e) {
        console.error('Failed to load Family SOS data:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setAdding(true);
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, relationship })
      });
      const json = await res.json();
      if (json.success && json.data) {
        setContacts((prev) => [json.data, ...prev]);
        setName('');
        setPhone('');
      }
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    const res = await fetch(`/api/contacts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5))
        });
        setShareLocation(true);
      },
      () => alert('Could not capture GPS location. You can still send SOS without GPS.')
    );
  };

  const handleTriggerSos = async () => {
    setSosError('');
    if (!consentGiven) {
      setSosError('Please confirm consent before sending Family SOS.');
      return;
    }
    setTriggering(true);
    try {
      const res = await fetch('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          shareLocation,
          consentGiven,
          lat: coords?.lat,
          lng: coords?.lng
        })
      });
      const json = await res.json();
      if (json.success && json.data) {
        setLatestSos(json.data);
        setSosHistory((prev) => [json.data, ...prev]);
      } else {
        setSosError(json.error || 'Failed to prepare SOS alert.');
      }
    } catch {
      setSosError('Network error while triggering Family SOS.');
    } finally {
      setTriggering(false);
    }
  };

  const shareText = encodeURIComponent(
    `${message}${shareLocation && coords ? ` My GPS: https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}` : ''}`
  );

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Prominent 112 Emergency Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-red-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              RAKSHAK 2.0 • Family SOS &amp; Trusted Contacts
            </span>
            <h1 className="text-2xl sm:text-4xl font-black">
              Trusted Circle &amp; Consent-First SOS Alerts
            </h1>
            <p className="text-xs sm:text-sm text-red-100">
              Notify trusted family members with optional live GPS coordinates. Always dial 112 directly if you are in immediate physical danger.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCallModalOpen(true)}
            className="shrink-0 bg-white text-red-700 hover:bg-red-50 font-black py-4 px-6 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-xl"
          >
            <PhoneCall className="w-5 h-5 fill-red-700" />
            <span>Call 112 (Official Emergency)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SOS Trigger Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-red-500" />
              Trigger Family SOS Alert
            </h2>

            <div className="text-xs space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SOS Message</label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="text-slate-900 dark:text-white block">Optional Location Sharing</strong>
                  <span className="text-[11px] text-slate-500">
                    {coords
                      ? `Coordinates ready: ${coords.lat}, ${coords.lng}`
                      : 'Location is NOT shared unless you explicitly grant GPS access.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCaptureLocation}
                  className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{coords ? 'Update GPS' : 'Attach My GPS'}</span>
                </button>
              </div>

              <label className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I consent to notify my {contacts.length} trusted contact(s)
                  {shareLocation && coords ? ' along with my current GPS coordinates' : ''}.
                </span>
              </label>

              {sosError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{sosError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleTriggerSos}
                disabled={triggering}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3.5 rounded-xl text-sm shadow-lg shadow-red-600/30"
              >
                {triggering ? 'Recording & Preparing SOS...' : 'Send Family SOS Alert'}
              </button>

              {latestSos && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>SOS Status: {latestSos.status} ({latestSos.contactsNotified.length} contacts queued)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`https://wa.me/?text=${shareText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg"
                    >
                      Send via WhatsApp
                    </a>
                    <a
                      href={`sms:?body=${shareText}`}
                      className="bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg"
                    >
                      Send via SMS
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Trusted Contacts Manager */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              Trusted Emergency Contacts ({contacts.length})
            </h2>

            <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contact Name"
                required
                className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91-98XXXXXXXX"
                required
                className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="Relation"
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 outline-none"
                />
                <button
                  type="submit"
                  disabled={adding}
                  className="bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold px-3 py-2 rounded-xl flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </form>

            <div className="space-y-2 text-xs">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <strong className="text-slate-900 dark:text-white">{c.name}</strong>
                    <span className="text-slate-500 ml-2">({c.relationship})</span>
                    <p className="text-slate-500 font-mono">{c.phone}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${c.phone}`}
                      className="bg-emerald-600 text-white font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                    >
                      <PhoneCall className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteContact(c.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500"
                      aria-label="Remove contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {sosHistory.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <strong className="text-slate-700 dark:text-slate-300 block">Recent SOS Delivery Log</strong>
                {sosHistory.slice(0, 4).map((s) => (
                  <div key={s.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex justify-between">
                    <span>{s.message.slice(0, 50)}... ({s.contactsNotified.length} contacts)</span>
                    <span className="font-bold text-emerald-500">{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Call112Modal isOpen={callModalOpen} onClose={() => setCallModalOpen(false)} />
    </div>
  );
}
