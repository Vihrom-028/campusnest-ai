# CampusNest AI — The AI Powered Student Housing Platform

CampusNest AI is an AI-powered student housing and roommate matching platform designed for engineering college students in Nagpur (**YCCE, GHRCE, Raisoni, PCE, Priyadarshini, JD College, GHRIET**).

Its core engine, **RoomieFit AI**, uses vector-style lifestyle matching powered by Google's Gemini 1.5/2.0 API to evaluate 16 lifestyle dimensions (sleep timing, study noise, cleanliness, food, guest policy) and generate multi-dimensional compatibility reports.

---

## 🌟 Key Features

- 🤖 **RoomieFit AI Engine**: Multi-dimensional lifestyle compatibility reports (0–100% score, strengths, friction points, AI recommendations).
- 🏢 **Hostel & PG Discovery**: Multi-filter search (college, budget, distance, amenities) with **AI Recommended** and **Demo Data** badges.
- 🎙️ **Voice Input & Narration**: Speak to answer quiz questions (Web Speech API) and listen to audio report narrations.
- 🔊 **Web Audio Sound Design**: Custom UI sound effects with a global Volume/Mute toggle.
- 🌙 **Modern Startup Design System**: Dark/Light mode, glassmorphic cards, SVG gauge charts, loading skeletons, and empty state illustrations.
- 🔐 **Supabase PostgreSQL & Auth**: Open self-service signup, session-safe authentication, and RLS data security policies.

---

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend & Database**: Supabase (PostgreSQL, Row Level Security, Auth)
- **AI Engine**: Google Gemini API (`@google/generative-ai`)
- **Speech & Audio**: Web Speech API (`SpeechRecognition`, `SpeechSynthesis`), Web Audio API

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Database Setup
Run [`supabase/schema.sql`](supabase/schema.sql) and [`supabase/seed.sql`](supabase/seed.sql) in your Supabase SQL Editor.

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.
