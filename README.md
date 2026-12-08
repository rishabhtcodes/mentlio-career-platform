<div align="center">

<img src="./docs/images/mentlio-banner.jpg" alt="Mentlio Career Platform Banner" width="100%" />

<br />

<img src="./public/mentlioBlack.png" alt="Mentlio Logo" width="64" height="64" />

# Mentlio Career Platform

**Your AI-Powered Career Compass — 3D Roadmaps, Personalized AI Agents, Voice Mock Interviews & 1:1 Mentorship**

[![Next.js](https://img.shields.io/badge/Next.js-16.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](./LICENSE)

[Overview](#-overview) •
[Key Features](#-key-features) •
[Architecture](#-architecture) •
[Tech Stack](#-tech-stack) •
[Project Structure](#-project-structure) •
[Getting Started](#-getting-started) •
[Testing](#-testing) •
[Deployment](#-deployment)

</div>

---

## 📖 Overview

**Mentlio** is an AI-powered career development ecosystem built with **Next.js 16**, **Supabase**, **Google Gemini**, **Groq**, and **LangChain**. It connects **students**, **working professionals**, and **industry mentors** inside a unified workspace featuring interactive 3D and node-based career roadmaps, voice-enabled AI mock interviews, smart college & job discovery, resume tooling, and real-time 1:1 video mentorship.

<div align="center">
  <img src="./docs/images/mentlio-ecosystem.jpg" alt="Mentlio Platform Ecosystem" width="92%" />
</div>

---

## 🌟 Key Features

### 🎓 Student & Candidate Workspace (`/home`)
- **Interactive Career Roadmaps & Learning Tracks (`/home/my-tracks`):** Visual node-based learning flows built with `@xyflow/react` and 3D visuals (`Three.js` / `Spline`) with AI-generated checkpoints and milestone tracking.
- **AI Career Coach & Tools (`/home/ai-tools`):** Conversational career guidance powered by Google Gemini, Groq (Llama), LangChain, and Pinecone vector retrieval, augmented with live web search via Tavily and SerpApi.
- **Voice AI Mock Interviews & Proctored Quizzes (`/home/interview-prep`, `/start-quiz`):** Voice-based mock interviews powered by Vapi AI alongside AI-generated Q&A banks, real-time evaluation, and proctoring/security guards.
- **1:1 Mentor Connect & Video Rooms (`/home/mentor-connect`, `/room/[roomid]`):** Discover verified mentors, book scheduled sessions, sync with Google Calendar, pay via Razorpay, and join live video calls powered by ZegoCloud.
- **Job Tracker & Career Board (`/home/job-tracker`, `/home/career-board`):** Track job applications, explore industry insights and YouTube learning resources, and get data-driven college suggestions.
- **Real-Time Messaging & Calendar (`/home/messages`, `/home/calendar`):** Direct communication between students and mentors with integrated scheduling.

### 🧑‍🏫 Mentor Portal (`/dashboard`)
- **Session & Schedule Management (`/dashboard/sessions`, `/dashboard/calender`):** Manage upcoming 1:1 bookings, availability, and session analytics.
- **Live Video & Content Uploads (`/dashboard/video-call-Home`, `/dashboard/upload`):** Host mentorship calls and upload guidance videos via ImageKit / Google Cloud Storage.
- **Mentor Messaging & Profile (`/dashboard/messages`, `/dashboard/profile`):** Communicate directly with mentees and showcase expertise, ratings, and availability.

### 🖼️ Visual Showcase

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./public/roadmap.png" alt="Interactive Career Roadmaps" height="160" />
      <br />
      <strong>Interactive Career Roadmaps</strong>
      <br />
      <sub>Milestone-driven learning paths & AI checkpoints</sub>
    </td>
    <td align="center" width="50%">
      <img src="./public/ai_assistant.png" alt="AI Career Assistant" height="160" />
      <br />
      <strong>AI Career Coach & Agents</strong>
      <br />
      <sub>Personalized career strategy, Q&A, and college guidance</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./public/1.png" alt="Voice AI Mock Interviews" height="160" />
      <br />
      <strong>Voice AI Mock Interviews</strong>
      <br />
      <sub>Real-time voice practice & structured feedback</sub>
    </td>
    <td align="center" width="50%">
      <img src="./public/hero1.png" alt="1:1 Mentor Video Connect" height="160" />
      <br />
      <strong>1:1 Video Mentorship</strong>
      <br />
      <sub>Live ZegoCloud calls with verified industry mentors</sub>
    </td>
  </tr>
</table>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    Client["Next.js 16 Client<br/>React 19 • Tailwind v4 • React Flow • Three.js"]

    subgraph API["Next.js App Router API (/api)"]
        AuthAPI["Auth & RBAC<br/>/api/auth/*"]
        AIAPI["AI Pipelines<br/>/api/ai/*"]
        DataAPI["Data & Search<br/>/api/data/* • /api/colleges • /api/jobs"]
        RTCAPI["Payments & Video<br/>/api/razorpay/* • /api/zego/token"]
    end

    subgraph AI["AI, Voice & Retrieval"]
        LLMs["Google Gemini & Groq"]
        LangChain["LangChain + Pinecone"]
        Search["Tavily • SerpApi • YouTube"]
        Voice["Vapi Voice AI"]
    end

    subgraph Infra["Persistence, Media & Real-Time"]
        Supabase["Supabase<br/>PostgreSQL + Auth + RLS"]
        Redis["Upstash Redis"]
        Storage["Google Cloud Storage & ImageKit"]
        Zego["ZegoCloud & Razorpay"]
    end

    Client --> AuthAPI
    Client --> AIAPI
    Client --> DataAPI
    Client --> RTCAPI

    AuthAPI --> Supabase
    DataAPI --> Supabase
    DataAPI --> Redis
    AIAPI --> LLMs
    AIAPI --> LangChain
    AIAPI --> Search
    Client --> Voice
    RTCAPI --> Zego
    DataAPI --> Storage
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js 16 (Turbopack), React 19, TypeScript 5, Tailwind CSS v4, Radix UI, MUI, Lucide React, Framer Motion |
| **3D & Visualization** | `@xyflow/react` (React Flow), `three`, `@react-three/fiber`, `@react-three/drei`, `@splinetool/react-spline`, Recharts |
| **AI & Agents** | Google Gemini (`@google/genai`, `@google/generative-ai`), Groq (`@langchain/groq`), LangChain, Pinecone Vector DB |
| **Voice & Search** | Vapi AI (`@vapi-ai/web`), Tavily (`@tavily/core`), SerpApi, YouTube Data API |
| **Backend & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL with Row-Level Security (RLS), Upstash Redis |
| **Real-Time, Auth & Billing** | ZegoCloud (`@zegocloud/zego-uikit-prebuilt`), OAuth (Google, Discord, Slack), hCaptcha, Razorpay |
| **Media & Storage** | Google Cloud Storage (`@google-cloud/storage`), ImageKit (`@imagekit/next`) |
| **State & Validation** | Zustand, Zod |

---

## 📁 Project Structure

```text
mentlio-career-platform/
├── docs/
│   └── images/                  # README visual assets (banner, ecosystem diagram)
├── public/                      # Brand logos, avatars, and static media assets
├── scripts/                     # Build helpers and automated E2E/security/LLM test suites
│   ├── check-live.mjs           # Read-only smoke checks against deployed URL
│   ├── generate-session-secret.mjs
│   ├── test-api-security.mjs    # Authorization & payment contract regression suite
│   ├── test-auth.mjs            # Authentication & validation test suite
│   ├── test-functional.mjs      # Cross-role functional E2E tests
│   └── test-llm.mjs             # Authenticated AI endpoint tests
├── src/
│   ├── app/
│   │   ├── (main)/home/         # Student workspace (tracks, AI tools, interview prep, jobs, mentors)
│   │   ├── (mentor-main)/dashboard/ # Mentor portal (sessions, calendar, messages, uploads)
│   │   ├── api/                 # Serverless API routes (ai, auth, data, razorpay, zego, google, etc.)
│   │   ├── auth/ & auth-mentor/ # Role-specific auth & onboarding flows
│   │   ├── room/[roomid]/       # Live 1:1 ZegoCloud video call room
│   │   ├── start-quiz/          # Career assessment quiz flow
│   │   └── web/                 # Public marketing & landing page
│   ├── components/              # Reusable UI primitives, Magic UI, Kokonut UI, proctoring components
│   ├── context/                 # React context providers (User, Quiz, Interview)
│   ├── hooks/                   # Custom hooks (mobile detection, quiz proctoring/security)
│   └── lib/                     # Auth, AI helpers, Pinecone/Redis clients, Razorpay, Zego tokens
├── supabase/
│   └── migrations/              # Production PostgreSQL schema & RLS policies
├── next.config.ts               # Security headers, image remote patterns, session secret setup
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18 or higher (v20+ recommended)
- **npm** or **pnpm**
- A **Supabase** project (PostgreSQL + Auth)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Priyanshukumar23/mentlio-career-platform.git
   cd mentlio-career-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```
   > Running install automatically invokes `scripts/generate-session-secret.mjs` via `postinstall` to ensure a local signing key is available if `SESSION_SECRET` is not set.

3. **Set up the database**
   Apply the schema migration in `supabase/migrations/20261022000000_production_schema.sql` to your Supabase PostgreSQL instance via the Supabase SQL Editor or Supabase CLI.

4. **Configure environment variables**
   Create a `.env.local` file in the project root (see [Environment Variables](#-environment-variables) below).

5. **Start the development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Environment Variables

Create a `.env.local` file in the project root with the keys needed for the modules you are running:

```env
# --- Core Auth & Session ---
SESSION_SECRET=your_random_secret_at_least_32_chars

# --- Supabase (Database & Auth) ---
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# --- AI & Vector Search ---
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=your_pinecone_index
TAVILY_API_KEY=your_tavily_api_key
SERPAPI_KEY=your_serpapi_key
YOUTUBE_API_KEY=your_youtube_api_key

# --- Voice AI & Real-Time Video ---
NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key
ZEGO_APP_ID=your_zego_app_id
NEXT_PUBLIC_ZEGO_APP_ID=your_zego_app_id
ZEGO_SERVER_SECRET=your_zego_server_secret

# --- OAuth & Calendar Sync ---
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
SLACK_CLIENT_ID=your_slack_client_id
SLACK_CLIENT_SECRET=your_slack_client_secret

# --- Payments (Razorpay) ---
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# --- Storage, Caching & Bot Protection ---
GCP_PROJECT_ID=your_gcp_project_id
GCP_BUCKET_ASSETS=your_gcs_bucket_name
GCP_SERVICE_ACCOUNT_KEY=your_service_account_json
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
NEXT_PUBLIC_HCAPTCHA_SITE_KEY=your_hcaptcha_site_key
```

---

## 🧪 Testing

The `scripts/` directory includes automated test suites covering authentication, API security, cross-role workflows, AI endpoints, and live deployment smoke checks. Start the local server first (`npm run dev`), then run:

| Command | Script | Purpose |
| :--- | :--- | :--- |
| `npm run test:auth` | `scripts/test-auth.mjs` | Registration validation, login, and session verification |
| `npm run test:security` | `scripts/test-api-security.mjs` | Authorization boundaries, ownership checks, and Razorpay order contracts |
| `npm run test:functional` | `scripts/test-functional.mjs` | End-to-end student & mentor HTTP workflows |
| `npm run test:llm` | `scripts/test-llm.mjs` | Authenticated AI endpoints (roadmaps, career coach, quiz feedback) |
| `npm test` | All of the above | Runs auth, security, functional, and LLM suites sequentially |
| `npm run test:live` | `scripts/check-live.mjs` | Read-only smoke checks against a deployed URL |
| `npm run lint` | `eslint` | Runs ESLint across the codebase |

---

## ☁️ Deployment

Mentlio is configured for deployment on **Vercel**:
- **Build & Runtime:** `next build --turbopack` (`next.config.ts` automatically ensures a fallback `session-secret.generated.ts` if `SESSION_SECRET` is omitted, though setting `SESSION_SECRET` in Vercel Environment Variables is strongly recommended for production).
- **Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: frame-ancestors 'self'`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`).
- **Production Console Stripping:** Non-error/warn `console.*` logs are stripped in production builds via `compiler.removeConsole`.

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "feat: add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.
