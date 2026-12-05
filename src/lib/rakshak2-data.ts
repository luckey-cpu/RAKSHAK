import { DisasterAlert, EmergencyFacility, ReportType, ReportUrgency } from './types';
import { verifiedHospitals } from './emergency-data';

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export const verifiedEmergencyFacilities: EmergencyFacility[] = [
  ...verifiedHospitals.map((h) => ({
    id: h.id,
    name: h.name,
    facilityType: (h.type === 'Government Apex Hospital' ? 'gov_hospital' : 'hospital') as
      | 'gov_hospital'
      | 'hospital',
    city: h.city,
    state: h.state,
    address: h.address,
    phone: h.phone,
    emergencyPhone: h.emergencyPhone,
    lat: h.lat,
    lng: h.lng,
    availability: h.has24x7Emergency ? '24x7 Emergency & Trauma' : 'Daytime OPD',
    verified: true,
    source: 'MoHFW / State Health Department Registry',
    features: [
      ...(h.has24x7Emergency ? ['24x7 Trauma Care'] : []),
      ...(h.bloodBankAvailable ? ['Blood Bank'] : [])
    ]
  })),
  {
    id: 'fac-jpr-police-mansarovar',
    name: 'Mansarovar Police Station (Jaipur South)',
    facilityType: 'police',
    city: 'Jaipur',
    state: 'Rajasthan',
    address: 'Madhyam Marg, Sector 7, Mansarovar, Jaipur 302020',
    phone: '0141-2782100',
    emergencyPhone: '112',
    lat: 26.8576,
    lng: 75.7648,
    availability: '24x7 Police Station & PCR',
    verified: true,
    source: 'Jaipur Commissionerate Police Directory',
    features: ['PCR Dispatch', 'Women Help Desk']
  },
  {
    id: 'fac-jpr-fire-mansarovar',
    name: 'Jaipur Nagar Nigam Fire Station (Mansarovar)',
    facilityType: 'fire',
    city: 'Jaipur',
    state: 'Rajasthan',
    address: 'RIICO Industrial Area / Shipra Path, Mansarovar, Jaipur 302020',
    phone: '0141-2395101',
    emergencyPhone: '101',
    lat: 26.8462,
    lng: 75.7745,
    availability: '24x7 Fire Tender Station',
    verified: true,
    source: 'Jaipur Municipal Corporation Fire Wing',
    features: ['Fire Tenders', 'Hydraulic Rescue']
  },
  {
    id: 'fac-jpr-amb-sms',
    name: '108 EMRI Ambulance Base (JLN Marg)',
    facilityType: 'ambulance',
    city: 'Jaipur',
    state: 'Rajasthan',
    address: 'SMS Hospital Emergency Gate, JLN Marg, Jaipur 302001',
    phone: '108',
    emergencyPhone: '108',
    lat: 26.9005,
    lng: 75.8142,
    availability: '24x7 ALS & BLS Fleet',
    verified: true,
    source: 'National Health Mission (NHM) Rajasthan 108',
    features: ['ALS Cardiac Ambulance', 'Free Emergency Dispatch']
  },
  {
    id: 'fac-del-police-cp',
    name: 'Connaught Place Police Station',
    facilityType: 'police',
    city: 'New Delhi',
    state: 'Delhi',
    address: 'Baba Kharak Singh Marg, Connaught Place, New Delhi 110001',
    phone: '011-23364139',
    emergencyPhone: '112',
    lat: 28.6304,
    lng: 77.2133,
    availability: '24x7 Central Delhi PCR',
    verified: true,
    source: 'Delhi Police Official Directory',
    features: ['24x7 Duty Officer', 'Tourist Police Desk']
  },
  {
    id: 'fac-del-fire-cp',
    name: 'Delhi Fire Service Headquarters & Station',
    facilityType: 'fire',
    city: 'New Delhi',
    state: 'Delhi',
    address: 'Connaught Lane, Barakhamba, New Delhi 110001',
    phone: '011-23414333',
    emergencyPhone: '101',
    lat: 28.6309,
    lng: 77.2244,
    availability: '24x7 Rapid Fire Response',
    verified: true,
    source: 'Delhi Fire Service (Govt of NCT Delhi)',
    features: ['Sky-Lift Rescue', 'Hazmat Unit']
  },
  {
    id: 'fac-mum-police-bandra',
    name: 'Bandra Police Station',
    facilityType: 'police',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: 'Hill Road, Bandra West, Mumbai 400050',
    phone: '022-26422112',
    emergencyPhone: '112',
    lat: 19.0554,
    lng: 72.8312,
    availability: '24x7 Mumbai Police Beat',
    verified: true,
    source: 'Mumbai Police Citizen Directory',
    features: ['Nirbhaya Squad', 'Traffic Coordination']
  },
  {
    id: 'fac-jpr-shelter-1',
    name: 'Jaipur Nagar Nigam Rain Basera & Relief Shelter',
    facilityType: 'shelter',
    city: 'Jaipur',
    state: 'Rajasthan',
    address: 'Sector 5 Community Centre, Mansarovar, Jaipur 302020',
    phone: '0141-2747400',
    emergencyPhone: '1078',
    lat: 26.8511,
    lng: 75.7712,
    availability: 'Emergency Weather & Flood Activation',
    verified: true,
    source: 'DDMA Jaipur Relief Shelter List (Sample Verification)',
    features: ['180 Bed Capacity', 'Drinking Water & First Aid'],
    isSampleReference: true
  }
];

export const initialDisasterAlerts: DisasterAlert[] = [
  {
    id: 'alt-imd-rain-jpr',
    type: 'heavy_rain',
    severity: 'warning',
    title: 'Orange Alert: Intense Monsoon Squall & Urban Waterlogging Risk',
    description:
      'Isolated heavy rainfall (64.5–115.5 mm) accompanied by gusty winds (40–50 kmph) forecast across Jaipur and East Rajasthan divisions over the next 24 hours.',
    affectedAreas: ['Mansarovar', 'Malviya Nagar', 'Sanganer', 'Durgapura Low-Lying Underpasses'],
    city: 'Jaipur',
    state: 'Rajasthan',
    sourceName: 'India Meteorological Department (IMD) — Jaipur Centre (Reference Feed)',
    issuedAt: '2026-12-05T08:30:00Z',
    expiresAt: '2026-12-06T20:30:00Z',
    guidance: [
      'Avoid submerged road underpasses and low-lying culverts where water depth exceeds 15 cm.',
      'Stay clear of leaning streetlights, transformers, and dangling overhead cables.',
      'Keep emergency power banks charged and store essential medicines in waterproof pouches.',
      'Dial 1078 (NDRF) or 112 immediately if trapped by rising water.'
    ],
    shelters: [
      {
        name: 'Mansarovar Sector 5 Community Relief Hall',
        address: 'Madhyam Marg, Sector 5, Mansarovar, Jaipur',
        capacity: '180 Persons (Water & First Aid)',
        lat: 26.8511,
        lng: 75.7712
      },
      {
        name: 'JLN Marg Govt Polytechnic Relief Camp',
        address: 'Near Gandhi Nagar, JLN Marg, Jaipur',
        capacity: '250 Persons (Medical Desk)',
        lat: 26.8812,
        lng: 75.8124
      }
    ],
    active: true,
    isSampleReference: true
  },
  {
    id: 'alt-ndma-heat-del',
    type: 'heatwave',
    severity: 'watch',
    title: 'Heatwave Advisory: Extreme Afternoon Thermal Stress (43°C–45°C)',
    description:
      'High daytime temperatures expected across Delhi NCR. Outdoor workers, senior citizens, and children advised to avoid direct sun exposure between 12:00 PM and 4:00 PM.',
    affectedAreas: ['Connaught Place', 'Karol Bagh', 'Rohini', 'East Delhi Industrial Belt'],
    city: 'New Delhi',
    state: 'Delhi',
    sourceName: 'NDMA & IMD Regional Met Centre New Delhi (Reference Feed)',
    issuedAt: '2026-12-04T06:00:00Z',
    expiresAt: '2026-12-07T18:00:00Z',
    guidance: [
      'Drink ORS, buttermilk, or clean water frequently even when not thirsty.',
      'Never leave children, elderly persons, or pets inside parked vehicles.',
      'Seek immediate 108 medical help if experiencing dizziness, hot dry skin, or confusion (heatstroke signs).'
    ],
    shelters: [
      {
        name: 'NDMC Cooling Shelter — Palika Kendra Annexe',
        address: 'Sansad Marg, Connaught Place, New Delhi',
        capacity: '120 Persons (ORS & Mist Fans)',
        lat: 28.6275,
        lng: 77.2149
      }
    ],
    active: true,
    isSampleReference: true
  },
  {
    id: 'alt-cwc-flood-mum',
    type: 'flood',
    severity: 'emergency',
    title: 'High Tide + Heavy Rain Coastal Flood Watch (Mithi River Basin)',
    description:
      'Coinciding 4.4m high tide with intense coastal showers increases flood risk in Bandra East, Kurla, and low-lying western suburbs.',
    affectedAreas: ['Bandra West', 'Bandra Kurla Complex', 'Sion', 'Dadar TT'],
    city: 'Mumbai',
    state: 'Maharashtra',
    sourceName: 'BMC Disaster Management & CWC Flood Bulletins (Reference Feed)',
    issuedAt: '2026-12-05T05:15:00Z',
    expiresAt: '2026-12-06T12:00:00Z',
    guidance: [
      'Check BMC waterlogging status before commuting along SV Road or Western Express Highway.',
      'Switch off ground-floor main breakers if water approaches electrical sockets.',
      'Contact BMC Helpline 1916 or National Emergency 112 for evacuation support.'
    ],
    shelters: [
      {
        name: 'Bandra West Municipal School Emergency Shelter',
        address: 'Pali Hill Road, Bandra West, Mumbai',
        capacity: '220 Persons',
        lat: 19.0621,
        lng: 72.8289
      }
    ],
    active: true,
    isSampleReference: true
  },
  {
    id: 'alt-hist-storm-blr',
    type: 'severe_weather',
    severity: 'advisory',
    title: 'Archived Advisory: Evening Thunderstorm & Tree-Fall Alert',
    description:
      'Previously issued squall warning for Bengaluru urban zones; municipal forestry teams cleared 11 fallen branches.',
    affectedAreas: ['Indiranagar', 'Koramangala', 'Jayanagar'],
    city: 'Bengaluru',
    state: 'Karnataka',
    sourceName: 'KSNDMC Karnataka Disaster Centre (Historical Reference)',
    issuedAt: '2026-11-28T11:00:00Z',
    expiresAt: '2026-11-29T06:00:00Z',
    guidance: [
      'Avoid parking under old avenue trees during gusty squalls.',
      'Report snapped power lines to BESCOM 1912.'
    ],
    shelters: [],
    active: false,
    isSampleReference: true
  }
];

export interface ParsedEmergencyVoiceReport {
  reportType: ReportType;
  category: string;
  urgency: ReportUrgency;
  city: string;
  state: string;
  address: string;
  title: string;
  description: string;
  requires112Banner: boolean;
  confidenceNote: string;
  extractedEntities: {
    detectedKeywords: string[];
    detectedLocation: string;
    detectedCity: string;
  };
}

const CITY_STATE_MAP: Array<{ city: string; state: string; aliases: string[] }> = [
  { city: 'Jaipur', state: 'Rajasthan', aliases: ['jaipur', 'mansarovar', 'c-scheme', 'malviya nagar', 'vaishali', 'durgapura', 'tonk road', 'raja park'] },
  { city: 'New Delhi', state: 'Delhi', aliases: ['delhi', 'new delhi', 'connaught place', 'karol bagh', 'rohini', 'dwarka', 'lajpat nagar', 'aiims'] },
  { city: 'Mumbai', state: 'Maharashtra', aliases: ['mumbai', 'bandra', 'andheri', 'dadar', 'parel', 'colaba', 'kurla'] },
  { city: 'Bengaluru', state: 'Karnataka', aliases: ['bengaluru', 'bangalore', 'indiranagar', 'koramangala', 'whitefield', 'jayanagar'] }
];

export function parseEmergencyVoiceText(rawText: string): ParsedEmergencyVoiceReport {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const detectedKeywords: string[] = [];

  let reportType: ReportType = 'civic';
  let category = 'Civic Problem (General)';
  let urgency: ReportUrgency = 'medium';
  let requires112Banner = false;

  if (
    lower.includes('accident') ||
    lower.includes('collision') ||
    lower.includes('crash') ||
    lower.includes('takkar') ||
    lower.includes('ghayal') ||
    lower.includes('injured') ||
    lower.includes('hit and run')
  ) {
    reportType = 'accident';
    category = 'Road Accident (Two-Wheeler / Pedestrian)';
    urgency = 'critical';
    requires112Banner = true;
    detectedKeywords.push('road accident / injury');
  } else if (
    lower.includes('fire') ||
    lower.includes('aag') ||
    lower.includes('smoke') ||
    lower.includes('cylinder') ||
    lower.includes('gas leak')
  ) {
    reportType = 'civic';
    category = 'Fire & Gas Hazard (Dial 101 / 112)';
    urgency = 'critical';
    requires112Banner = true;
    detectedKeywords.push('fire / gas hazard');
  } else if (
    lower.includes('bijli') ||
    lower.includes('electric') ||
    lower.includes('wire') ||
    lower.includes('tar') ||
    lower.includes('spark') ||
    lower.includes('transformer') ||
    lower.includes('current')
  ) {
    reportType = 'civic';
    category = 'Electricity Faults & Dangling Wires';
    urgency = 'critical';
    requires112Banner = true;
    detectedKeywords.push('electrical hazard');
  } else if (
    lower.includes('manhole') ||
    lower.includes('dhakkan') ||
    lower.includes('open drain')
  ) {
    reportType = 'civic';
    category = 'Open Manholes & Infrastructure Risks';
    urgency = 'critical';
    detectedKeywords.push('open manhole');
  } else if (
    lower.includes('pothole') ||
    lower.includes('gaddha') ||
    lower.includes('sadak') ||
    lower.includes('road')
  ) {
    reportType = 'civic';
    category = 'Potholes & Damaged Roads';
    urgency = 'high';
    detectedKeywords.push('road / pothole');
  } else if (
    lower.includes('paani') ||
    lower.includes('water') ||
    lower.includes('leak') ||
    lower.includes('pipe') ||
    lower.includes('flood') ||
    lower.includes('baadh')
  ) {
    reportType = 'civic';
    category = 'Water Leakage & Supply Issues';
    urgency = 'high';
    detectedKeywords.push('water / flood');
  } else if (
    lower.includes('light') ||
    lower.includes('batti') ||
    lower.includes('andhera')
  ) {
    reportType = 'civic';
    category = 'Broken Streetlights';
    urgency = 'medium';
    detectedKeywords.push('streetlight');
  } else if (
    lower.includes('kachra') ||
    lower.includes('garbage') ||
    lower.includes('dustbin') ||
    lower.includes('safai')
  ) {
    reportType = 'civic';
    category = 'Garbage Accumulation & Waste Management';
    urgency = 'medium';
    detectedKeywords.push('sanitation / garbage');
  } else if (lower.includes('traffic') || lower.includes('signal')) {
    reportType = 'civic';
    category = 'Broken Traffic Lights & Road Hazards';
    urgency = 'high';
    detectedKeywords.push('traffic signal');
  }

  let detectedCity = 'Jaipur';
  let detectedState = 'Rajasthan';
  let detectedLocation = '';

  for (const entry of CITY_STATE_MAP) {
    for (const alias of entry.aliases) {
      if (lower.includes(alias)) {
        detectedCity = entry.city;
        detectedState = entry.state;
        if (alias !== entry.city.toLowerCase()) {
          detectedLocation = alias
            .split(' ')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
        }
        break;
      }
    }
    if (detectedLocation) break;
  }

  if (!detectedLocation) {
    const matchMein = text.match(/([a-zA-Z0-9\u0900-\u097F\s,-]{3,35})\s+(mein|me|में)/i);
    const matchNear = text.match(/(?:near|paas|ke paas|at|के पास)\s+([a-zA-Z0-9\u0900-\u097F\s,-]{3,35})/i);
    if (matchMein?.[1]) {
      detectedLocation = matchMein[1].trim();
    } else if (matchNear?.[1]) {
      detectedLocation = matchNear[1].trim();
    }
  }

  const cleanAddress = detectedLocation
    ? `${detectedLocation}, ${detectedCity}`
    : `${detectedCity} (Please verify exact street landmark)`;

  const title =
    reportType === 'accident'
      ? `Road Accident reported near ${detectedLocation || detectedCity}`
      : `${category} near ${detectedLocation || detectedCity}`;

  return {
    reportType,
    category,
    urgency,
    city: detectedCity,
    state: detectedState,
    address: cleanAddress,
    title,
    description: text,
    requires112Banner,
    confidenceNote:
      'Extracted automatically from speech/text. Review all fields carefully before submitting. AI never dispatches emergency responders.',
    extractedEntities: {
      detectedKeywords: detectedKeywords.length > 0 ? detectedKeywords : ['general civic assistance'],
      detectedLocation: detectedLocation || detectedCity,
      detectedCity
    }
  };
}
