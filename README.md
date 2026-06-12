# PrepSense — AI Interview Coach

A full-stack AI-powered mock interview tool. Select your target role and experience level, answer real interview questions, and receive instant AI feedback on every answer — with a full performance report at the end.

## Features
- Role-specific questions across 10 job titles
- Minimum answer length enforcement (quality over speed)
- Animated SVG score arc per question
- Per-question score bar chart in summary
- Strengths, improvements, verdict, and a personal tip
- Clean dark UI with ambient glow and grain texture

## Stack
| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Python FastAPI |
| AI | Groq API — LLaMA 3.3 70B (free) |

## Run Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

> Add your Groq API key to `backend/main.py` line 18 before running.
