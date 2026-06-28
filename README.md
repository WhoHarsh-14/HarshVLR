# HarshVLR — AI-Powered Valorant Companion

HarshVLR is a modern, premium, production-ready web application designed as the ultimate companion for Valorant players. It provides real-time ranked stats tracking, daily store monitoring, active match intelligence, and personalized AI-generated coaching reports.

Developed with a sleek, dark-themed user interface inspired by Valorant itself, featuring red accents (#FF4655), micro-animations, and modern glassmorphism.

---

## 🚀 Key Features

*   **Riot Authentication (RSO)**: Secure PKCE OAuth2 authentication. Your Riot credentials never touch our servers.
*   **Player Dashboard**: Real-time rank monitoring, RR progress bar, key statistics (ACS, ADR, Win Rate, K/D, Headshot %), RR history charts, and top agents/weapons statistics.
*   **Daily Store Tracker**: View your daily skins, featured bundles, and active Night Markets with countdowns and custom wishlist notifications.
*   **Live Match Intelligence**: Visualizes ranks, level, win rates, and headshot percentages of all 10 players in your active game, with low-level/suspicious account warnings and party detection.
*   **AI Coach Center**: Powered by Google Gemini. Uploads match telemetry and analyzes positioning, utility usage, aim, economy, and game sense, outputting a curated practice plan and tomorrow's training drills.
*   **Demo Mode**: Fully operational demo sandbox with realistic mock fixtures, allowing direct evaluation and showcase without requiring developer API keys.

---

## 🛠️ Tech Stack

*   **Frontend**: Next.js 16 (App Router), React 19, TypeScript, TailwindCSS v4, Framer Motion, Recharts
*   **Authentication**: Riot Sign On (RSO) OAuth2 PKCE, Jose (JWT session signing), Crypto (AES-256-GCM token encryption)
*   **Database**: PostgreSQL, Prisma ORM 7
*   **Caching & Limiting**: Serverless Upstash Redis
*   **AI Engine**: Google Gemini Pro API

---

## ⚙️ Quick Start

### 1. Prerequisites
Ensure you have Node.js 18+ and `npm` installed.

### 2. Installation
Clone the repository, enter the folder, and install dependencies:
```bash
npm install
```

### 3. Environment Setup
Copy the sample environment file to `.env.local`:
```bash
cp .env.local.example .env.local
```
Out of the box, `.env.local` contains dummy encryption keys enabling **Demo Mode**. To connect official APIs, populate:
*   `HENRIK_API_KEY`: Unofficial HenrikDev API Key (de-facto standard)
*   `GOOGLE_AI_API_KEY`: Gemini API Key
*   `DATABASE_URL`: Connection string for PostgreSQL
*   `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`: Serverless Redis configuration

### 4. Prisma Client Generation
Generate the type-safe Prisma client:
```bash
npx prisma generate
```

### 5. Running the Application
Launch the local Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application. Click **"Try Demo Mode"** to instantly log into the preview session.

---

## 🛡️ Security & Performance

*   **Token Encryption**: Player access/refresh tokens are stored in the DB using AES-256-GCM at rest, encrypted with a 32-character server-side secret.
*   **CSRF Protection**: Automatic Origin/Referer verification in `proxy.ts` for all state-changing API mutations.
*   **Rate Limiting**: Sliding window rate limiting enforced via Upstash Redis per client IP address.
*   **Caching**: Cache-aside caching model with specific TTLs for all external Henrik API queries (e.g., 30s for Live Match, 2hr for MMR, 24hr for static valorant-api.com assets).
