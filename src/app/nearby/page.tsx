'use client';

import React, { useEffect, useState } from 'react';
import {
  MapPin,
  PhoneCall,
  Navigation,
  Search,
  Compass,
  ShieldCheck,
  Hospital,
  Flame,
  Shield,
  Ambulance,
  Home
} from 'lucide-react';
import DynamicLeafletMap, { type MapMarkerItem } from '@/components/DynamicLeafletMap';
import Call112Modal from '@/components/Call112Modal';
import type { EmergencyFacility } from '@/lib/types';

interface FacilityWithDistance extends EmergencyFacility {
  distanceKm: number | null;
}

const TYPE_META: Record<
  EmergencyFacility['facilityType'],
  { label: string; color: MapMarkerItem['color']; badge: string }
> = {
  gov_hospital: { label: 'Govt Apex Hospital', color: 'emerald', badge: 'Govt Hospital' },
  hospital: { label: 'District Hospital', color: 'emerald', badge: 'Hospital' },
  ambulance: { label: '108 Ambulance Hub', color: 'amber', badge: 'Ambulance' },
  police: { label: 'Police Station', color: 'blue', badge: 'Police' },
  fire: { label: 'Fire Station', color: 'red', badge: 'Fire' },
  shelter: { label: 'Relief Shelter', color: 'purple', badge: 'Shelter' }
};

export default function NearbyEmergencyPage() {
  const [facilities, setFacilities] = useState<FacilityWithDistance[]>([]);
  const [city, setCity] = useState('All');
  const [facilityType, setFacilityType] = useState('All');
  const [query, setQuery] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [callModalOpen, setCallModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const params = new URLSearchParams();
      if (city !== 'All') params.set('city', city);
      if (facilityType !== 'All') params.set('type', facilityType);
      if (query.trim()) params.set('q', query.trim());
      if (userCoords) {
        params.set('lat', String(userCoords.lat));
        params.set('lng', String(userCoords.lng));
      }
      try {
        const res = await fetch(`/api/facilities?${params.toString()}`);
        const data = await res.json();
        if (active && data.success) {
          setFacilities(data.data);
        }
      } catch (e) {
        console.error('Failed to load facilities:', e);
      }
    })();
    return () => {
      active = false;
    };
  }, [city, facilityType, query, userCoords]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5))
        });
      },
      () => alert('Location permission denied or unavailable. You can filter by city manually.')
    );
  };

  const mapMarkers: MapMarkerItem[] = facilities.map((f) => ({
    id: f.id,
    lat: f.lat,
    lng: f.lng,
    title: f.name,
    subtitle: `${f.address}${f.distanceKm !== null ? ` • ${f.distanceKm} km away` : ''}`,
    badge: TYPE_META[f.facilityType].badge,
    color: TYPE_META[f.facilityType].color,
    isSample: f.isSampleReference
  }));

  const getTypeIcon = (t: EmergencyFacility['facilityType']) => {
    if (t === 'police') return <Shield className="w-4 h-4 text-blue-500" />;
    if (t === 'fire') return <Flame className="w-4 h-4 text-red-500" />;
    if (t === 'ambulance') return <Ambulance className="w-4 h-4 text-amber-500" />;
    if (t === 'shelter') return <Home className="w-4 h-4 text-purple-500" />;
    return <Hospital className="w-4 h-4 text-emerald-500" />;
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              RAKSHAK 2.0 • Nearby Emergency Assistance
            </span>
            <h1 className="text-2xl sm:text-4xl font-black">
              Verified Hospitals, Police, Fire &amp; Ambulance Finder
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Interactive OpenStreetMap locator with verified phone numbers, distance calculation (with GPS consent), and turn-by-turn navigation links.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGetLocation}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-3 rounded-xl text-xs flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>{userCoords ? 'GPS Active (Recalculate)' : 'Sort by My GPS Distance'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCallModalOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-black px-4 py-3 rounded-xl text-xs flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call 112</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hospital, station, or street..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-3 py-2.5 outline-none"
              />
            </div>

            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 outline-none"
            >
              <option value="All">All Cities</option>
              <option value="Jaipur">Jaipur</option>
              <option value="New Delhi">New Delhi</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Bengaluru">Bengaluru</option>
            </select>

            <select
              value={facilityType}
              onChange={(e) => setFacilityType(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 outline-none"
            >
              <option value="All">All Facility Types</option>
              <option value="gov_hospital">Government Apex Hospitals</option>
              <option value="hospital">District &amp; Trauma Hospitals</option>
              <option value="ambulance">108 Ambulance Hubs</option>
              <option value="police">Police Stations</option>
              <option value="fire">Fire Stations</option>
              <option value="shelter">Emergency Relief Shelters</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
            <span className="font-bold">Legend:</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Hospital</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Ambulance</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Police</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Fire</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" /> Shelter</span>
          </div>
        </div>

        {/* Map + List */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-3">
            <DynamicLeafletMap
              markers={mapMarkers}
              selectedId={selectedId}
              onSelectMarker={setSelectedId}
              heightClassName="h-[480px]"
            />
            <p className="text-[11px] text-slate-500">
              Verified locations are sourced from official MoHFW, NHM, State Police, and Municipal Fire registries. Entries marked &ldquo;Sample Reference&rdquo; are demonstration shelter coordinates.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {facilities.map((f) => (
              <div
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                className={`p-4 rounded-2xl border transition cursor-pointer bg-white dark:bg-slate-900 ${
                  selectedId === f.id
                    ? 'border-amber-500 ring-2 ring-amber-400/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(f.facilityType)}
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {TYPE_META[f.facilityType].label}
                    </span>
                  </div>
                  {f.distanceKm !== null && (
                    <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                      {f.distanceKm} km
                    </span>
                  )}
                </div>

                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mt-1.5">{f.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{f.address}</p>

                <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px]">
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <ShieldCheck className="w-3 h-3" /> {f.source}
                  </span>
                  {f.isSampleReference && (
                    <span className="bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2 py-0.5 rounded font-bold">
                      Sample Shelter Reference
                    </span>
                  )}
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
                  <a
                    href={`tel:${f.emergencyPhone || f.phone}`}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call {f.emergencyPhone || f.phone}</span>
                  </a>
                  <a
                    href={`https://www.openstreetmap.org/directions?to=${f.lat}%2C${f.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-2 px-3 rounded-xl flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Navigate</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Call112Modal isOpen={callModalOpen} onClose={() => setCallModalOpen(false)} />
    </div>
  );
}
