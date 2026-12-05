'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapMarkerItem {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  badge?: string;
  color?: 'red' | 'amber' | 'emerald' | 'blue' | 'cyan' | 'purple';
  weight?: number;
  isSample?: boolean;
}

interface LeafletMapProps {
  markers: MapMarkerItem[];
  center?: [number, number];
  zoom?: number;
  mode?: 'markers' | 'heatmap';
  selectedId?: string | null;
  onSelectMarker?: (id: string) => void;
  heightClassName?: string;
}

const COLOR_HEX: Record<NonNullable<MapMarkerItem['color']>, string> = {
  red: '#dc2626',
  amber: '#f59e0b',
  emerald: '#10b981',
  blue: '#2563eb',
  cyan: '#06b6d4',
  purple: '#9333ea'
};

export default function LeafletMap({
  markers,
  center = [26.885, 75.795],
  zoom = 12,
  mode = 'markers',
  selectedId,
  onSelectMarker,
  heightClassName = 'h-[420px]'
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (markers.length === 0) {
      map.setView(center, zoom);
      return;
    }

    const bounds: L.LatLngTuple[] = [];

    for (const m of markers) {
      if (!Number.isFinite(m.lat) || !Number.isFinite(m.lng)) continue;
      bounds.push([m.lat, m.lng]);
      const hex = COLOR_HEX[m.color || 'amber'];
      const isSelected = selectedId === m.id;

      if (mode === 'heatmap') {
        const radius = Math.max(450, Math.min(2200, (m.weight || 50) * 18));
        const circle = L.circle([m.lat, m.lng], {
          radius,
          color: hex,
          weight: isSelected ? 3 : 1.5,
          fillColor: hex,
          fillOpacity: isSelected ? 0.45 : 0.28
        });
        circle.bindPopup(
          `<div style="min-width:190px;font-family:system-ui,sans-serif;">
            <strong style="display:block;font-size:13px;color:#0f172a;">${escapeHtml(m.title)}</strong>
            ${m.subtitle ? `<span style="display:block;font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(m.subtitle)}</span>` : ''}
            ${m.badge ? `<span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;background:${hex};color:#fff;font-size:10px;font-weight:700;">${escapeHtml(m.badge)}</span>` : ''}
            ${m.isSample ? `<span style="display:block;margin-top:4px;font-size:10px;color:#b45309;">Sample / Reference Hotspot</span>` : ''}
          </div>`
        );
        circle.on('click', () => onSelectMarker?.(m.id));
        circle.addTo(group);
      }

      const pinSize = isSelected ? 22 : 16;
      const icon = L.divIcon({
        className: 'rakshak-leaflet-pin',
        iconSize: [pinSize, pinSize],
        iconAnchor: [pinSize / 2, pinSize / 2],
        html: `<div style="
          width:${pinSize}px;
          height:${pinSize}px;
          border-radius:9999px;
          background:${hex};
          border:${isSelected ? '3px solid #ffffff' : '2px solid #0f172a'};
          box-shadow:0 2px 8px rgba(0,0,0,0.45);
        "></div>`
      });

      const marker = L.marker([m.lat, m.lng], { icon });
      marker.bindPopup(
        `<div style="min-width:190px;font-family:system-ui,sans-serif;">
          <strong style="display:block;font-size:13px;color:#0f172a;">${escapeHtml(m.title)}</strong>
          ${m.subtitle ? `<span style="display:block;font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(m.subtitle)}</span>` : ''}
          ${m.badge ? `<span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;background:${hex};color:#fff;font-size:10px;font-weight:700;">${escapeHtml(m.badge)}</span>` : ''}
        </div>`
      );
      marker.on('click', () => onSelectMarker?.(m.id));
      marker.addTo(group);
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 14);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [markers, mode, selectedId, onSelectMarker, center, zoom]);

  return (
    <div className={`relative w-full ${heightClassName} rounded-2xl overflow-hidden border border-slate-700 bg-slate-950`}>
      <div ref={containerRef} className="w-full h-full z-0" />
    </div>
  );
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
