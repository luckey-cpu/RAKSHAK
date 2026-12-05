# 🛡️ RAKSHAK 2.0 (रक्षक)
### *"Har Mushkil Mein, Aapke Saath."*

> **AI-Powered Smart Public Safety, Emergency Response, and Civic Assistance Platform for India**

---

## 🇮🇳 Vision & Brand
**RAKSHAK 2.0** is a unified public safety, emergency support, and civic grievance platform built for citizens, volunteers, response coordinators, and municipal administrators across India. Designed for high-stress situations, RAKSHAK pairs dark-navy/emergency-red accessibility-first UI with multilingual voice AI, interactive OpenStreetMap geospatial views, real-time SSE updates, and verified national helplines.

- **Name:** RAKSHAK 2.0 (रक्षक)
- **Tagline:** *"Har Mushkil Mein, Aapke Saath."* (हर मुश्किल में, आपके साथ।)
- **Language Support:** English, Hindi (हिंदी), and Hinglish
- **Accessibility:** High Contrast Mode toggle, Dynamic Font Sizing (`A` / `A+` / `A++`), and Family Assist workflows

---

## 🌟 Core & RAKSHAK 2.0 Capabilities

### 1. 🎙️ AI Emergency Voice Assistant (`/voice-assistant` & `Bolkar Batao`)
- **Multilingual Speech-to-Text:** Supports Hindi, English, and Hinglish (`hi-IN` / `en-IN` Web Speech API with text fallback).
- **Structured Extraction:** Calls `/api/voice-parse` (Gemini-assisted when `GEMINI_API_KEY` is set, with deterministic multilingual fallback) to extract incident type (`civic` / `accident`), category, urgency, city, address, and title.
- **Human-in-the-Loop Safety:** Users review, edit, and confirm every extracted field before submission. AI never independently dispatches emergency responders.

### 2. 🚨 Live Emergency Command Center (`/command-center` & `/admin`)
- **7-Stage Incident Lifecycle:** `Submitted` → `Under Review` → `Verified` → `Assigned` → `In Progress` → `Resolved` → `Closed` (plus `Rejected`).
- **Role-Protected Operations:** Restricted to authenticated `admin` and `coordinator` sessions (`HttpOnly` HMAC-SHA256 signed cookies).
- **Interactive Incident Map:** Geolocated incidents plotted on OpenStreetMap via Leaflet (`LeafletMap.tsx`).
- **Real-Time Stream:** Live Server-Sent Events (`/api/events`) push new reports, status updates, and escalations to operators.

### 3. 📊 AI-Powered Risk Heatmap & Analytics (`/analytics`)
- **Geographic Risk Density:** Interactive Leaflet circle/density overlays for road accidents, critical hazards, and repeated civic hotspots.
- **Filters & Trends:** Filter by category and `daily` / `weekly` / `monthly` timeframes.
- **Transparent Labeling:** Clearly distinguishes submitted incidents from demonstration seed hotspots, with an explicit notice that historical density does not predict future emergencies.

### 4. 🌊 Smart Disaster Alert System (`/alerts`)
- **Multi-Hazard Bulletins:** Flood, Heavy Rainfall, Heatwave, Cyclone, and Severe Weather alerts with severity levels (`advisory`, `watch`, `warning`, `emergency`).
- **Verified Attribution & Shelters:** Displays source agency, issued/expiry timestamps, preparedness checklists, and relief shelter locations.
- **Live Broadcast:** Authorized coordinators/admins can publish new alerts (`POST /api/alerts`) pushed in real time via SSE.

### 5. 🆘 Family SOS & Trusted Contacts (`/sos`)
- **Trusted Circle:** Add and manage trusted emergency contacts (`/api/contacts`).
- **Consent-First Location Sharing:** Explicit consent confirmation is required before triggering an SOS or attaching GPS coordinates (`/api/sos`).
- **Prominent 112 Access & Delivery Log:** Keeps India's unified 112 dialer prominent and provides WhatsApp/SMS share links with delivery status tracking.

### 6. 🤝 Volunteer & Rescue Coordination (`/volunteer`)
- **Volunteer Profiles & Inventory:** Register citizen volunteers with skills, resources, verified organizations, and availability (`available`, `on_duty`, `unavailable`).
- **Coordinator-Only Task Assignment:** Only `coordinator` or `admin` roles can assign tasks (`/api/tasks`), with backend safety guardrails preventing untrained volunteers from being assigned to `high_restricted` hazard tasks.

### 7. ⏱️ Smart Complaint Escalation & Proof of Resolution (`/track`)
- **7-Stage Visual Stepper:** Live lookup by Reference ID (`RAK-2026-XXXXX`).
- **SLA & Overdue Alerts:** Tracks urgency-based SLA deadlines (`4h` critical, `24h` high, `48h` medium, `72h` low) and lets citizens escalate overdue/urgent cases to supervisors (`/api/reports/[id]/escalate`).
- **Before & After Proof + Citizen Feedback:** Side-by-side resolution photos, official remarks, immutable audit history, and 1–5 star citizen feedback (`/api/reports/[id]/feedback`).

### 8. 🏥 Nearby Emergency Assistance (`/nearby`, `/medical`, `/police`, `/fire`)
- **Interactive Facility Locator:** Leaflet + OpenStreetMap view of verified Government Apex Hospitals, District Hospitals, 108 Ambulance Hubs, Police Stations, Fire Stations, and Relief Shelters.
- **Distance & Navigation:** Optional GPS-based Haversine distance sorting and direct OpenStreetMap turn-by-turn navigation links.

### 9. 🗺️ Community Issue Map, Offline Mode & Smart Assistant
- **Community Map (`/community-map`):** Interactive Leaflet hotspot clusters with `+1 I Also Face This Issue` upvotes (`/api/community`).
- **Low-Network / Offline Mode (`/offline`):** LocalStorage draft queuing, `Pending Sync` badges, one-click sync when online, and cached emergency numbers.
- **Smart Complaint Assistant & AI Chatbot:** Live completeness gauge on `/civic-report`, Family Assist reporting for elderly/vulnerable citizens, and floating multilingual chatbot widget (`/api/chat`).

---

## 📱 Pages & Routes Overview

| Route | Purpose |
| :--- | :--- |
| `/` | Home / Landing Page with Call 112 CTA, search, core cards, 2.0 modules & Proof of Resolution |
| `/dashboard` | Citizen Safety Dashboard (alerts, recent reports, notifications, quick launcher) |
| `/voice-assistant` | AI Emergency Voice Assistant (Hindi, English, Hinglish) |
| `/emergency` | Guided Emergency Triage & First-Aid / CPR Protocols |
| `/nearby` | Nearby Hospitals, Police, Fire, Ambulance & Shelters (Leaflet Map + Distance) |
| `/community-map` | Community Issue Clusters & Citizen Upvotes (Leaflet Map) |
| `/track` | 7-Stage Complaint Tracker, SLA Escalation, Feedback & Proof of Resolution |
| `/alerts` | Smart Disaster Alert System & Relief Shelters |
| `/sos` | Family SOS & Trusted Contacts |
| `/volunteer` | Volunteer Registration & Coordinator Task Board |
| `/command-center` | Live Emergency Command Center (Admin & Coordinator) |
| `/analytics` | Risk Heatmap & Daily/Weekly/Monthly Analytics |
| `/login` | Multi-Role Sign In & Citizen/Volunteer Registration |
| `/profile` | User Profile, Role Badge & Accessibility Preferences |
| `/about` | About RAKSHAK 2.0, Safety Commitments & Privacy Architecture |
| `/civic-report`, `/accident-report`, `/directory`, `/medical`, `/police`, `/fire`, `/public-services`, `/offline`, `/admin` | Preserved & integrated RAKSHAK 1.x routes |

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** Next.js 16 (Turbopack, App Router, React 19), TypeScript 5, Tailwind CSS v4, `lucide-react`
- **Maps:** Leaflet + OpenStreetMap (`src/components/LeafletMap.tsx`, `DynamicLeafletMap.tsx`)
- **Backend:** Next.js Route Handlers (`src/app/api/**`) with IP rate limiting & input sanitization (`src/lib/security.ts`)
- **Real-Time:** Server-Sent Events (`/api/events`, `src/lib/realtime.ts`, `src/lib/useRealtimeEvents.ts`)
- **Database & Storage:** Supabase PostgreSQL (`@supabase/supabase-js`, `@supabase/ssr`) with optimized indexes, RLS policies, atomic RPCs, and Storage bucket (`supabase/migrations/`), plus automatic local JSON fallback (`data/rakshak_store.json`, `data/rakshak2_store.json`) when Supabase keys are not configured
- **Testing:** Node.js native test runner (`npm test`)

---

## ⚙️ Setup & Running Locally

### 1. Prerequisites
- Node.js v18+
- npm v9+

### 2. Installation
```bash
git clone https://github.com/luckey-cpu/RAKSHAK.git
cd RAKSHAK
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

| Variable | Description | Requirement |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | Required for live Supabase DB |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Publishable / Anon Key | Required for live Supabase DB |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase Secret / Service Role Key | Required for live Supabase DB (never prefix with `NEXT_PUBLIC_`) |
| `ADMIN_SECRET` | Secret key for HMAC-SHA256 session signing | Recommended in production |
| `GEMINI_API_KEY` | Optional Google Gemini API key | Falls back to built-in multilingual engine |
| `NEXT_PUBLIC_APP_URL` | Base application URL | `http://localhost:3000` |

### 4. Supabase Database Setup (Optional — Local Fallback Active by Default)
Run the SQL files in order in your Supabase SQL Editor:
1. `supabase/migrations/20261205000000_init_rakshak.sql`
2. `supabase/migrations/20261206000000_rakshak_2_upgrade.sql`
3. `supabase/seed.sql`

### 5. Development, Testing & Production Build
```bash
npm run dev      # Start development server at http://localhost:3000
npm test         # Run automated unit tests
npm run lint     # Run ESLint checks
npm run build    # Create production build
npm start        # Start production server
```

---

## 🔐 Demo Role Credentials (`/login` & `/command-center`)
- **Administrator:** `admin@rakshak.gov.in` / `RakshakAdmin@2026!`
- **Response Coordinator:** `coordinator@rakshak.gov.in` / `Coordinator@2026!`
- **Volunteer:** `volunteer@rakshak.gov.in` / `Volunteer@2026!`
- **Citizen:** `citizen@rakshak.in` / `Citizen@2026!`

---

## ⚖️ Legal, Dispatch & Good Samaritan Disclaimers
1. **National Emergency Priority:** RAKSHAK prioritizes India's unified **112** helpline for all urgent emergencies. Never delay an emergency call to complete an online form.
2. **Honest Dispatch Disclosure:** RAKSHAK does not fabricate live ambulance locations or claim responders have been dispatched without official confirmation. AI voice assistance prepares drafts for human review only.
3. **Good Samaritan Protection:** Under Section 134A of the Motor Vehicles (Amendment) Act, citizens assisting road accident victims are protected from civil or criminal liability and police harassment.
4. **Platform Independence:** RAKSHAK is a public assistance and citizen enablement platform and does not replace State Police, Municipal Corporations, or NDMA/IMD authorities.
