import { NextRequest, NextResponse } from 'next/server';
import { calculateDistanceKm, verifiedEmergencyFacilities } from '@/lib/rakshak2-data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city') || 'All';
  const type = searchParams.get('type') || 'All';
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const latParam = Number(searchParams.get('lat'));
  const lngParam = Number(searchParams.get('lng'));
  const hasCoords = Number.isFinite(latParam) && Number.isFinite(lngParam);

  try {
    const results = verifiedEmergencyFacilities
      .filter((f) => {
        const matchesCity = city === 'All' || f.city.toLowerCase() === city.toLowerCase();
        const matchesType = type === 'All' || f.facilityType === type;
        const matchesQ =
          !q ||
          f.name.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q) ||
          f.city.toLowerCase().includes(q);
        return matchesCity && matchesType && matchesQ;
      })
      .map((f) => ({
        ...f,
        distanceKm: hasCoords ? calculateDistanceKm(latParam, lngParam, f.lat, f.lng) : null
      }))
      .sort((a, b) => {
        if (a.distanceKm !== null && b.distanceKm !== null) {
          return a.distanceKm - b.distanceKm;
        }
        return a.name.localeCompare(b.name);
      });

    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    console.error('API Facilities GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch nearby facilities' }, { status: 500 });
  }
}
