# SmartHire AI

> AI-powered recruitment platform built with Django REST Framework, React, and OpenAI — designed as a portfolio project for Full Stack, Python, and GenAI roles.

[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://python.org)
[![Django](https://img.shields.io/badge/Django-5.0-green.svg)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://reactjs.org)
[![DRF](https://img.shields.io/badge/DRF-3.15-red.svg)](https://www.django-rest-framework.org)

## Overview

**SmartHire AI** is a full-stack recruitment platform that leverages Generative AI to streamline the hiring process. Job seekers can analyze resumes, match against job descriptions, generate cover letters, and prepare for interviews. Recruiters can post jobs, review applications, and manage candidates.

### Key Features

| Feature | Description |
|---------|-------------|
| **AI Resume Analysis** | Parse resumes, extract skills/education, and compute ATS compatibility scores |
| **Smart Job Matching** | AI-driven candidate-to-job fit scoring with skill gap analysis |
| **Cover Letter Generator** | Personalized cover letters tailored to specific job postings |
| **Interview Prep** | AI-generated interview questions by role and difficulty level |
| **Job Board** | Full CRUD job listings with search, filters, and applications |
| **Role-Based Access** | Separate dashboards for recruiters and job seekers |
| **JWT Authentication** | Secure token-based auth with automatic refresh |

## Tech Stack

**Backend:** Python · Django 5 · Django REST Framework · SQLite · JWT (SimpleJWT) · OpenAI API  
**Frontend:** React 18 · Vite · React Router · Axios · Tailwind CSS · Lucide Icons  
**AI/ML:** OpenAI GPT-4o-mini with intelligent demo-mode fallback (no API key required)

## Project Structure

```
SmartHire-AI/
├── backend/
│   ├── smarthire/          # Django project settings
│   ├── apps/
│   │   ├── users/          # Custom user model, auth, profiles
│   │   ├── jobs/           # Job postings & applications
│   │   ├── resumes/        # Resume upload & parsing
│   │   └── ai_engine/      # GenAI service layer & endpoints
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Layout, shared UI
│   │   ├── context/        # Auth context provider
│   │   ├── pages/          # Route pages
│   │   └── services/       # API client (Axios)
│   └── package.json
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- (Optional) OpenAI API key for live AI responses

### 1. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

Backend runs at **http://127.0.0.1:8000**

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

### Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Recruiter | `recruiter` | `demo1234` |
| Job Seeker | `jobseeker` | `demo1234` |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register new user |
| POST | `/api/auth/login/` | Obtain JWT tokens |
| GET | `/api/auth/profile/` | Get user profile |
| GET/POST | `/api/jobs/` | List/create jobs |
| GET | `/api/jobs/stats/` | Dashboard statistics |
| GET/POST | `/api/jobs/applications/` | Manage applications |
| GET/POST | `/api/resumes/` | Manage resumes |
| POST | `/api/resumes/{id}/analyze/` | AI resume analysis |
| POST | `/api/ai/match-job/` | AI job matching |
| POST | `/api/ai/cover-letter/` | Generate cover letter |
| POST | `/api/ai/interview-questions/` | Generate interview questions |

## AI Configuration

The platform works in **demo mode** without an OpenAI API key — using keyword extraction and template-based responses. For full GenAI capabilities:

```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
```

## Architecture Highlights

- **Service Layer Pattern** — AI logic isolated in `ai_engine/services.py` with clean fallback
- **Custom User Model** — Role-based access (job_seeker, recruiter, admin)
- **JWT with Auto-Refresh** — Axios interceptors handle token rotation seamlessly
- **RESTful API Design** — Pagination, search, filtering, and proper HTTP status codes
- **Responsive UI** — Mobile-first design with Tailwind CSS utility classes

## Skills Demonstrated

- **Python/Django:** Models, migrations, admin, management commands, custom auth
- **DRF:** Serializers, ViewSets, permissions, JWT authentication, pagination
- **React:** Hooks, context API, routing, form handling, API integration
- **SQL:** Relational modeling, foreign keys, unique constraints, aggregations
- **GenAI:** Prompt engineering, JSON parsing, OpenAI API integration, graceful degradation
- **DevOps-ready:** Environment variables, CORS, `.gitignore`, seed data scripts

## License

MIT — Free to use for portfolio and learning purposes.

---

Built with care for demonstrating production-quality Full Stack + AI engineering skills.
"# SmartHire-AI" 
