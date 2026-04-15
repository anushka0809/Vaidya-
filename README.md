# 🏥 Vaidya — AI-Powered Healthcare Platform

> A modern, template-ready healthcare platform featuring AI diagnostics, interactive health visualization, and voice-based medical assistance.

![Vaidya](https://img.shields.io/badge/Vaidya-Healthcare_Platform-00D4AA?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTIyIDEyaC00bC0zIDlMOSAzbC0zIDlIMiIvPjwvc3ZnPg==)
![License](https://img.shields.io/badge/License-MIT-6C63FF?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Template-FF6B9D?style=for-the-badge)

---

## ✨ Features

| Feature | Description | Tech |
|---------|-------------|------|
| 🎬 **Video Intro** | Cinematic full-screen intro with animated overlays | HTML5 Video, CSS Animations |
| 🏠 **Interactive Landing** | Glassmorphic LP with auth modals | Supabase Auth, CSS |
| 🗺️ **Health Heatmap** | Geographic health data visualization | Leaflet.js, GeoJSON |
| 🤖 **AI Nurse** | Interactive 3D nurse with chat | Three.js, Supabase |
| 📹 **Live Feed** | Camera-based multimodal diagnostics | WebRTC, Canvas API |
| 📞 **VAPI Call** | Voice AI health assistant | VAPI SDK, WebSocket |

---

## 🛠️ Tech Stack

### Frontend
- **Build:** Vite 6
- **Language:** Vanilla JS (ES Modules)
- **Styling:** CSS Custom Properties + Glassmorphism
- **3D:** Three.js
- **Maps:** Leaflet.js
- **Auth:** Supabase JS Client

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth (JWT)
- **Voice AI:** VAPI

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/anushka0809/Vaidya-.git
cd Vaidya-
npm install
cd server && npm install && cd ..
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your Supabase and VAPI credentials
```

### 3. Set Up Supabase
- Create a project at [supabase.com](https://supabase.com)
- Run the migration: `supabase/migrations/001_initial_schema.sql`
- Optionally seed data: `supabase/seed.sql`

### 4. Run Development Servers
```bash
npm run dev:all
# Frontend: http://localhost:3000
# Backend:  http://localhost:4000
```

---

## 📁 Project Structure

```
Vaidya/
├── datasets/                    # Tech stack documentation
│   ├── frontend_techstack.json
│   └── backend_techstack.json
├── public/                      # Static assets
│   └── assets/
├── src/
│   ├── css/                     # Modular stylesheets
│   │   ├── global.css           # Design system & tokens
│   │   ├── landing.css          # Landing page styles
│   │   ├── auth.css             # Auth modal styles
│   │   ├── heatmap.css          # Heatmap page styles
│   │   ├── nurse.css            # 3D Nurse page styles
│   │   ├── livefeed.css         # Live feed styles
│   │   └── vapi.css             # VAPI call UI styles
│   ├── js/                      # JavaScript modules
│   │   ├── main.js              # App entry point
│   │   ├── router.js            # SPA hash router
│   │   ├── supabase.js          # Supabase client
│   │   ├── auth.js              # Auth logic
│   │   ├── intro.js             # Video intro
│   │   ├── heatmap.js           # Leaflet heatmap
│   │   ├── nurse.js             # Three.js nurse
│   │   ├── livefeed.js          # Camera feed
│   │   └── vapi.js              # VAPI integration
│   └── components/              # Reusable UI components
│       ├── navbar.js
│       ├── sidebar.js
│       └── loader.js
├── server/                      # Backend API
│   ├── index.js                 # Express entry point
│   ├── config/
│   │   └── supabase.js          # Service-role client
│   ├── routes/
│   │   ├── auth.js
│   │   ├── heatmap.js
│   │   ├── nurse.js
│   │   ├── feed.js
│   │   └── vapi.js
│   ├── middleware/
│   │   └── auth.js
│   └── package.json
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql
├── index.html                   # Main SPA entry
├── vite.config.js
├── package.json
└── .env.example
```

---

## 🌿 Branch Strategy

| Branch | Purpose |
|--------|---------|
| `template` | Clean base template — use this to start new projects |
| `basic` | Template + all feature placeholders & basic implementations |
| `main` | Stable release branch |

---

## 📊 Datasets

Two comprehensive datasets document every technology used:

- **`datasets/frontend_techstack.json`** — All frontend libs, routes, design tokens, and feature specs
- **`datasets/backend_techstack.json`** — All backend tables, API endpoints, middleware, and server config

---

## 📄 License

MIT © 2026 Vaidya Health Platform
