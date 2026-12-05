'use client';

import dynamic from 'next/dynamic';
export type { MapMarkerItem } from './LeafletMap';

const DynamicLeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full rounded-2xl border border-slate-800 bg-slate-900/90 flex items-center justify-center text-xs text-slate-400">
      Loading interactive OpenStreetMap...
    </div>
  )
});

export default DynamicLeafletMap;
