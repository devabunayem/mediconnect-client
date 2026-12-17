# MediConnect Client

Frontend web application for **MediConnect** — a next-gen telehealth and specialist care booking platform.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4

## User Roles

- **Patient:** Discover specialists, book consultations, and complete payments via Stripe.
- **Operator:** Doctors and clinics managing schedules, availability, and consultations.
- **Admin:** Full platform governance, verification, and oversight.

## Project Structure

```text
client/
├── src/
│   ├── app/            # Next.js App Router pages & layouts
│   ├── lib/            # API client & utility helpers
│   └── types/          # Shared TypeScript interfaces
├── .env.example
├── package.json
└── tsconfig.json
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your API URL and Stripe publishable key.
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
