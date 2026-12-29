<div align="center">

# ✨ ResuCraft — AI Resume Builder

**Build resume drafts tailored to target roles with Gemini AI, real-time scoring, and professional templates.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)

</div>

---

## 📋 Overview

ResuCraft is a **full-stack AI-powered resume builder** that helps job seekers create professional, resumes informed by ATS-style checks. It combines a beautiful React frontend with a Node.js/Express backend, PostgreSQL database, and Google's Gemini AI to deliver real-time resume optimization and scoring.

Built for developers, designers, and professionals who want to stand out — not just pass the filter.

---

## ✅ Features

| Category | Feature |
|----------|---------|
| 🤖 **AI Optimization** | Gemini-powered ATS analysis, keyword suggestions, and STAR-format bullet generation |
| 📊 **Real-time Scoring** | Live ATS score gauge with detailed breakdown across 6 categories |
| 🎨 **3 Templates** | Modern (two-column), Professional (classic), and Minimal layouts |
| 🔀 **Drag & Drop** | Reorder resume sections with dnd-kit drag-and-drop |
| 📄 **PDF Export** | Selectable-text PDF download with html2canvas + jsPDF |
| 🔐 **Secure Auth** | JWT authentication with HTTP-only cookies (no localStorage tokens) |
| 💾 **Cloud Sync** | PostgreSQL-backed resume storage with full CRUD operations |
| 🌗 **Dark Mode** | System-aware theme toggle with smooth transitions |
| 📸 **Photo Capture** | Webcam integration for professional headshots |
| 🔄 **Backup/Restore** | JSON export/import for offline resume backup |
| 💡 **AI Sidebar** | Real-time Gemini co-pilot for summary and experience rewriting |
| 🎯 **Keyword Intel** | Industry-specific skill and keyword suggestions by target role |

---

## Engineering highlights

- Server-side AI requests and a structured resume editing workflow.
- PostgreSQL-backed user data and resume CRUD, with a JSONB resume model.
- Authentication using signed JWTs in HTTP-only cookies and bcrypt password hashing.
- PDF export, template rendering, drag-and-drop reordering and client-side state management.

See the [React source](src/), [API implementation](server.ts), and [database setup](db.ts).

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| [React 19](https://react.dev/) | UI framework with JSX transform |
| [TypeScript 5.8](https://www.typescriptlang.org/) | Type-safe development |
| [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first styling |
| [Zustand](https://zustand.docs.pmnd.rs/) | Lightweight state management |
| [Framer Motion](https://motion.dev/) | Animations and transitions |
| [Lucide React](https://lucide.dev/) | Icon library |
| [Sonner](https://sonner.emilkowal.dev/) | Toast notifications |
| [dnd-kit](https://dndkit.com/) | Drag-and-drop section reordering |
| [jsPDF](https://github.com/parallax/jsPDF) + [html2canvas](https://html2canvas.hertzen.com/) | PDF generation |

### Backend
| Technology | Purpose |
|-----------|---------|
| [Express.js](https://expressjs.com/) | REST API server |
| [PostgreSQL](https://www.postgresql.org/) | Relational database |
| [JSON Web Tokens](https://jwt.io/) | Stateless authentication |
| [bcrypt.js](https://github.com/dcodeIO/bcrypt.js) | Password hashing (12 salt rounds) |
| [Google Gemini AI](https://ai.google.dev/) | Resume optimization and ATS analysis |

### Tooling
| Technology | Purpose |
|-----------|---------|
| [Vite 6](https://vite.dev/) | Build tool and dev server |
| [tsx](https://github.com/privatenumber/tsx) | TypeScript execution for server |
| [esbuild](https://esbuild.github.io/) | Server bundling for production |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client (React SPA)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │ Landing  │  │Dashboard │  │  Editor  │  │  Auth  │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘  │
│                    │ Zustand State │                     │
└────────────────────┼───────────────┼────────────────────┘
                     │  HTTP + Cookies│
┌────────────────────┼───────────────┼────────────────────┐
│               Express.js API Server                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │Auth Routes│  │CRUD Routes│ │  AI Routes (Gemini)  │  │
│  │ JWT+bcrypt│  │  Resumes  │ │ /generate /suggest   │  │
│  └─────┬────┘  └─────┬────┘  └──────────┬───────────┘  │
│        │             │                   │              │
│  ┌─────┴─────────────┴───┐  ┌────────────┴───────────┐ │
│  │     PostgreSQL (pg)   │  │   Google Gemini API    │  │
│  │  users • resumes      │  │   Gemini API           │  │
│  └───────────────────────┘  └────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x ([Download](https://nodejs.org/))
- **PostgreSQL** ≥ 14.x ([Download](https://www.postgresql.org/download/))
- **Gemini API Key** ([Get one free](https://aistudio.google.com/apikey))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/mohamine777/ai-resume-builder.git
cd ai-resume-builder

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your database credentials and API key

# 4. Start the development server
npm run dev
```

The app will be running at **http://localhost:3000**

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `DATABASE_SSL` | ❌ | Set to `"true"` for remote SSL connections |
| `JWT_SECRET` | ✅ | Secret key for JWT signing (min 32 chars) |
| `GEMINI_API_KEY` | ✅ | Google Gemini API key for AI features |
| `NODE_ENV` | ❌ | `development` (default) or `production` |

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🐘 PostgreSQL Setup

### Option A: Using pgAdmin 4

1. **Install PostgreSQL** and **pgAdmin 4**
2. Open pgAdmin → Right-click **Databases** → **Create** → **Database**
3. Name it `resucraft` (or any name matching your `DATABASE_URL`)
4. The app will automatically create the required tables on first run

### Option B: Using psql CLI

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE resucraft;

# Exit
\q
```

### Database Schema (auto-created)

```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL DEFAULT 'Untitled Resume',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  template VARCHAR(50) NOT NULL DEFAULT 'modern',
  ats_score INTEGER NOT NULL DEFAULT 0,
  ai_analysis JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 🔐 Authentication Flow

ResuCraft uses **JWT tokens stored in HTTP-only cookies** — an approach that reduces direct JavaScript access to tokens:

```
┌──────────┐                    ┌──────────────┐                ┌────────────┐
│  Client  │                    │ Express API  │                │ PostgreSQL │
└────┬─────┘                    └──────┬───────┘                └──────┬─────┘
     │  POST /api/auth/register        │                               │
     │  { email, password, name }      │                               │
     ├────────────────────────────────►│                               │
     │                                 │  bcrypt.hash(password, 12)    │
     │                                 │  INSERT INTO users            │
     │                                 ├──────────────────────────────►│
     │                                 │         user record           │
     │                                 │◄──────────────────────────────┤
     │                                 │  jwt.sign({ id, email })     │
     │  Set-Cookie: token=JWT          │                               │
     │  (httpOnly, sameSite=lax)       │                               │
     │◄────────────────────────────────┤                               │
     │                                 │                               │
     │  GET /api/auth/me               │                               │
     │  Cookie: token=JWT              │                               │
     ├────────────────────────────────►│                               │
     │                                 │  jwt.verify(token)           │
     │                                 │  SELECT FROM users            │
     │                                 ├──────────────────────────────►│
     │  { user: { id, email, ... } }   │                               │
     │◄────────────────────────────────┤                               │
```

**Security highlights:**
- Passwords hashed with bcrypt (12 salt rounds)
- JWT stored in HTTP-only cookies (inaccessible to JavaScript)
- `sameSite: "lax"` helps reduce cross-site request risks; review CSRF protection before deployment
- Token expiry: 7 days
- No localStorage authentication

---

## 📁 Folder Structure

```
ai-resume-builder/
├── db.ts                          # PostgreSQL connection pool & schema init
├── server.ts                      # Express API server (auth, CRUD, AI routes)
├── index.html                     # HTML entry point
├── vite.config.ts                 # Vite build configuration
├── tsconfig.json                  # TypeScript configuration
├── package.json                   # Dependencies and scripts
├── .env.example                   # Environment variable template
├── .gitignore                     # Git ignore rules
├── LICENSE                        # MIT License
│
└── src/
    ├── main.tsx                   # React entry point
    ├── App.tsx                    # Root component with view routing
    ├── types.ts                   # TypeScript type definitions
    ├── index.css                  # Global styles + Tailwind config
    ├── vite-env.d.ts              # Vite type declarations
    │
    ├── hooks/
    │   └── useAuth.ts             # Authentication hook + Zustand store
    │
    ├── store/
    │   ├── useUIStore.ts          # Theme, view, and UI state
    │   ├── useResumeStore.ts      # Resume CRUD and sync state
    │   └── useFormStore.ts        # Form field state management
    │
    └── components/
        ├── auth/
        │   └── AuthPage.tsx       # Login/Register form
        ├── landing/
        │   └── Landing.tsx        # Marketing landing page
        ├── dashboard/
        │   └── Dashboard.tsx      # Resume management dashboard
        ├── editor/
        │   ├── Editor.tsx         # Main resume editor (multi-step)
        │   ├── AISuggestionsSidebar.tsx  # AI co-pilot sidebar
        │   ├── SectionReorder.tsx # Drag-and-drop section ordering
        │   └── templates/
        │       ├── index.ts       # Template barrel exports
        │       ├── ModernTemplate.tsx    # Two-column sidebar layout
        │       ├── ClassicTemplate.tsx   # Single-column corporate layout
        │       └── MinimalTemplate.tsx   # Clean whitespace layout
        ├── layout/
        │   ├── Header.tsx         # Navigation header
        │   └── Footer.tsx         # Site footer
        └── ui/
            ├── ThemeToggle.tsx    # Light/dark mode toggle
            └── LoadingSpinner.tsx # Animated loading indicator
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | ❌ | Server health check |
| `POST` | `/api/auth/register` | ❌ | Create new account |
| `POST` | `/api/auth/login` | ❌ | Sign in |
| `GET` | `/api/auth/me` | ✅ | Get current user profile |
| `POST` | `/api/auth/logout` | ❌ | Clear auth cookie |
| `GET` | `/api/resumes` | ✅ | List user's resumes |
| `POST` | `/api/resumes` | ✅ | Create new resume |
| `PUT` | `/api/resumes/:id` | ✅ | Update resume |
| `DELETE` | `/api/resumes/:id` | ✅ | Delete resume |
| `POST` | `/api/generate` | 🔓 | AI ATS analysis (rate-limited) |
| `POST` | `/api/suggestions` | 🔓 | AI summary/experience suggestions |
| `POST` | `/api/suggest-keywords` | 🔓 | AI keyword recommendations |

> 🔓 = Optional auth (works for both authenticated and anonymous users)

---

## 🧪 Available Scripts

```bash
npm run dev      # Start development server (port 3000)
npm run build    # Build for production (Vite + esbuild)
npm run start    # Run production server
npm run lint     # TypeScript type checking
npm run clean    # Remove build artifacts
```

---

## 🔮 Future Improvements

- [ ] Password reset flow via email
- [ ] Resume sharing via public URLs
- [ ] Multiple AI model support (GPT-4, Claude)
- [ ] Cover letter generation
- [ ] LinkedIn profile import
- [ ] Resume version history
- [ ] Collaborative editing
- [ ] Custom template builder
- [ ] i18n / multi-language support
- [ ] Docker Compose deployment

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

---

<div align="center">

**Portfolio project · Full-stack web development**

[⬆ Back to Top](#-resucraft--ai-resume-builder)

</div>

---

Explore more projects on [@mohamine777](https://github.com/mohamine777).
