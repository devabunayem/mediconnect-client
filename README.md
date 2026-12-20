<div align="center">

<img src="./public/images/mediconnect-mark.svg" alt="MediConnect Logo" width="68" height="68" />

<br />

<a href="https://github.com/devabunayem/mediconnect-client">
  <img src="https://readme-typing-svg.demolab.com?font=Geist&weight=800&size=32&pause=1400&color=1256D8&center=true&vCenter=true&width=760&height=52&lines=MEDICONNECT+TELEHEALTH+%26+CARE+SAAS;VERIFIED+SPECIALIST+BOOKING+%2B+AI" alt="MediConnect Telehealth & Care SaaS" />
</a>

**A role-based telehealth and specialist booking platform built with Next.js 16,<br />Express 5, MongoDB Atlas, Google OAuth, Groq RAG AI, and Stripe Checkout.**

<br />

<p>
  <a href="https://mediconnect-client-five.vercel.app">
    <img src="https://img.shields.io/badge/LIVE_SITE-MEDICONNECT--CLIENT-1256D8?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Site" />
  </a>
  <a href="https://mediconnect-server-kappa.vercel.app/api/v1/health">
    <img src="https://img.shields.io/badge/LIVE_API-MEDICONNECT--SERVER-0D0D0D?style=for-the-badge&logo=express&logoColor=white" alt="Live API" />
  </a>
</p>
<p>
  <a href="https://github.com/devabunayem/mediconnect-client">
    <img src="https://img.shields.io/badge/CLIENT_REPO-GITHUB-1256D8?style=for-the-badge&logo=github&logoColor=white" alt="Client Repo" />
  </a>
  <a href="https://github.com/devabunayem/mediconnect-server">
    <img src="https://img.shields.io/badge/SERVER_REPO-GITHUB-0B2F7A?style=for-the-badge&logo=github&logoColor=white" alt="Server Repo" />
  </a>
</p>

<br />

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,mongodb,express,nodejs,vercel&theme=dark" alt="Tech Stack Icons" />
</p>

<p>
  <img src="https://img.shields.io/badge/JWT_%26_RBAC-3_Roles-0D0D0D?style=flat-square&logo=jsonwebtokens&logoColor=white" alt="JWT & RBAC" />
  <img src="https://img.shields.io/badge/Google_OAuth-2.0_Sign--In-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google OAuth" />
  <img src="https://img.shields.io/badge/Stripe-Checkout_%26_PDF-635BFF?style=flat-square&logo=stripe&logoColor=white" alt="Stripe" />
  <img src="https://img.shields.io/badge/Groq_LLM-RAG_AI_Chat-F55036?style=flat-square" alt="Groq AI" />
</p>
<p>
  <img src="https://img.shields.io/badge/Motion-Framer_Motion-1256D8?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Scroll-Lenis_Smooth-0D0D0D?style=flat-square" alt="Lenis" />
  <img src="https://img.shields.io/badge/Charts-Recharts-10B981?style=flat-square" alt="Recharts" />
  <img src="https://img.shields.io/badge/Lucide-Icons-0D0D0D?style=flat-square&logo=lucide&logoColor=white" alt="Lucide Icons" />
</p>

</div>

---

## Why MediConnect Exists

Finding a trustworthy specialist shouldn't mean calling five clinics, guessing availability, or sitting in an overbooked waiting room. **MediConnect** brings discovery, real-time slot scheduling, AI symptom triage, encrypted checkout, and post-visit PDF invoices into one calm, responsive web app built for **Patients**, **Doctors / Clinics (Operators)**, and **Admins**.

---

## Core Features

- **Role-Based Dashboards (`DashboardShell`)**
  - **Patient Workspace (`/dashboard/patient`):** Overview KPIs, monthly spend chart, booking status breakdown, upcoming consultation card, appointment filtering, Stripe payment trigger, inline cancel confirmation, downloadable jsPDF A4 invoices, star rating/reviews, saved doctors, and recently viewed tracking.
  - **Operator / Doctor & Clinic Portal (`/dashboard/operator`):** Revenue analytics, schedule capacity, slot publisher & edit modal, patient queue with status progression and inline prescriptions, and patient review feed.
  - **Admin Control Center (`/dashboard/admin`):** Platform revenue & specialty distribution charts, operator verification queue (approve/suspend), dedicated Doctors, Clinics, and Patients directories, role management with custom dropdowns, and Stripe transaction audit ledger.
- **Cal.com-Inspired Scheduling (`/doctors/[id]`):** Split editorial specialist profile, 3-pane date/mode/time scheduler with `12h/24h` sliding toggle, automatic past-slot locking (`Asia/Dhaka` UTC+6), and mandatory intake form leading directly to Stripe Checkout.
- **Live RAG AI Health Chat (`/ai-assistant` + Floating Widget):** Grounded in live MongoDB departments, verified doctors, fees, ratings, and upcoming open slots. Naturally converses in **Bengali**, **Banglish**, or **English**, supports `@mention` for verified doctors, file attachment chips, mode switching (`Swift / Balanced / Deep`), Stop/Abort control, and renders real doctor portrait cards beneath relevant replies.
- **Modern Auth Experience (`/login` & `/register`):** 50/50 split animated swipe layout with living Cobalt WebGL backdrop, password validation, Google OAuth 2.0 Sign-In (`google-auth-library` + Google Identity Services), and role-aware redirects.
- **Multi-Filter Specialist Directory (`/doctors`):** Minimal single-row search bar on mobile/tablet with expandable filter drawer (city, consultation mode, sort, fee budget, rating, experience) and single-line scrollable specialty chips.

---

## Color Palette & Psychology

| Color | Hex | Role & Psychology |
| :--- | :--- | :--- |
| **Cobalt Blue** | `#1256D8` | Primary brand accent — conveys clinical trust, calm authority, and reliability without feeling cold or sterile. |
| **Warm Ivory** | `#FAF9F7` / `#F7F7F5` | Canvas & secondary surfaces — softens prolonged reading compared to harsh pure-white glare, evoking medical paper. |
| **Pure White** | `#FFFFFF` | Elevated cards & form surfaces — reinforces hygiene, clarity, and breathing room around dense scheduling data. |
| **Graphite Ink** | `#0D0D0D` | Primary text & high-contrast actions — sharp editorial hierarchy with strong legibility on light surfaces. |
| **Muted Slate** | `#5F605B` / `#7A7B75` | Secondary metadata, labels, and tabular figures — keeps chrome quiet so real patient data leads. |
| **Semantic Signals** | `#10B981` · `#F59E0B` · `#E11D48` | Strictly reserved for status meaning: paid/completed, pending/soon, and cancelled/emergency. |

---

## Design Inspiration & Craft

- **Hero & Product Preview:** Editorial SaaS storytelling with a living WebGL Cobalt field and scaled interactive previews.
- **Scheduling UX:** Inspired by **Cal.com** — clean 3-pane picker, `12h/24h` toggle, clear available vs unavailable slots.
- **Dashboards:** Quiet clinical chrome inspired by modern Linear / Stripe dashboards — single neutral ramp, hairline borders, one accent color, `tabular-nums` figures, and clear chart hierarchy.
- **Motion System:** Unified easing curve `[0.22, 1, 0.36, 1]` and spring pills (`framer-motion` `layoutId`) with global `<MotionConfig reducedMotion="user">` and Lenis smooth scrolling.
- **Custom Controls:** Every native `<select>` replaced with a custom animated `<CustomSelect />`, and `sonner` toasts styled as translucent Apple Liquid Glass pills.

---

## Key Technical Challenges & Solutions

1. **Double-Booking & Elapsed Past-Slot Prevention:**
   - Enforced collision checks against confirmed appointments before locking slots, and introduced timezone-safe **Asia/Dhaka (UTC+6)** checks so morning slots automatically become unavailable once their start time has passed — across `/doctors`, `/doctors/[id]`, `/appointments`, and the AI assistant.
2. **Real MongoDB-Grounded Conversational AI:**
   - Injected live departments, verified doctors, fees, ratings, and upcoming open slot counts into the Groq system prompt with strict JSON output validation, preventing hallucinated doctor names or expired slot times.
3. **Stripe Checkout & Redirect Reliability:**
   - Booking immediately creates a real Stripe Checkout session, redirects straight to Stripe, and pairs `/payment/success` verification with an automatic `POST /payments/sync-pending` safety net on the Patient Dashboard.
4. **Framer Motion + Portal Stacking Bugs:**
   - Fixed fixed-position mobile drawers getting trapped inside transformed headers by portaling to `document.body` and placing `<AnimatePresence>` *inside* the portal with `useSyncExternalStore` hydration guards. Scoped `layoutId` per viewport so sliding pills never teleport to hidden mobile duplicates.
5. **Performance & Responsiveness:**
   - Added `IntersectionObserver` + `visibilitychange` pausing to WebGL fields, `next/dynamic` lazy loading for heavy homepage sections, `content-visibility: auto`, and responsive card views for data tables on mobile.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS 4
- **Animation & UX:** Framer Motion, Lenis Smooth Scroll, Lucide React, Sonner (Liquid Glass toasts)
- **Data Viz & PDF:** Recharts, jsPDF
- **Backend API:** Node.js, Express 5, TypeScript, MongoDB Atlas (Mongoose)
- **Auth & AI & Payments:** JWT + bcrypt, Google OAuth 2.0, Groq LLM API, Stripe Checkout

---

## Project Structure

```text
client/
├── public/
│   └── images/
│       ├── mediconnect-mark.svg
│       └── doctors/                 # 8 studio Cobalt specialist portraits
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Landing page (Hero, Specialties, Carousel, Workflow, Reviews)
│   │   ├── doctors/                 # Multi-filter directory + /doctors/[id] Cal.com scheduler
│   │   ├── ai-assistant/            # Full-page conversational RAG AI chat
│   │   ├── dashboard/               # patient/, operator/, and admin/ workspaces
│   │   ├── login/ & register/       # 50/50 animated sliding split auth + Google OAuth
│   │   ├── payment/                 # success/, fail/, cancel/
│   │   └── about/, contact/, emergency/, privacy/, terms/, profile/
│   ├── components/
│   │   ├── DashboardShell.tsx       # Unified unslopped sidebar + mobile drawer shell
│   │   ├── AuthSplitShowcase.tsx    # Sliding Cobalt/Ivory auth experience
│   │   ├── FloatingAiChat.tsx       # Global bottom-right AI widget
│   │   ├── GoogleSignInButton.tsx   # Google Identity Services button
│   │   └── ui/                      # CustomSelect, ChatComposer, ParticleField, CloudShader
│   ├── context/                     # AuthContext, ThemeContext
│   └── lib/                         # API client, jsPDF invoice generator, utils
└── package.json
```

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
```

Required variables in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

```bash
# 3. Start development server
npm run dev

# 4. Typecheck & build for production
npx tsc --noEmit
npm run build
```

---

## Demo Test Accounts

> You can also click the **Patient**, **Doctor / Clinic**, or **Admin** quick-fill boxes directly on [`/login`](https://mediconnect-client-five.vercel.app/login).

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@mediconnect.com` | `Admin@1234` | Full governance, verification, users & transactions |
| **Doctor / Operator** | `doctor@mediconnect.com` | `Doctor@1234` | Schedule slots, patient queue, prescriptions & analytics |
| **Patient** | `patient@mediconnect.com` | `Patient@1234` | Book slots, Stripe test card `4242...4242`, AI triage & invoices |

---

<div align="center">
  <sub>Built with care by <a href="https://github.com/devabunayem">Abu Nayem</a> · MediConnect</sub>
</div>
