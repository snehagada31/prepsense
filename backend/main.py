from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
import re
import json
import uuid

app = FastAPI(title="PrepSense API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ⬇️ PASTE YOUR GROQ API KEY HERE (free at console.groq.com)
GROQ_API_KEY = "PASTE_YOUR_GROQ_KEY_HERE"

client = Groq(api_key=GROQ_API_KEY)

class StartRequest(BaseModel):
    role: str
    experience: str

class StartResponse(BaseModel):
    session_id: str
    question: str
    question_number: int
    total_questions: int

class AnswerRequest(BaseModel):
    session_id: str
    role: str
    experience: str
    question: str
    answer: str
    question_number: int
    total_questions: int

class FeedbackResponse(BaseModel):
    score: int
    what_was_good: str
    what_was_missing: str
    ideal_answer_hint: str
    next_question: str | None
    is_complete: bool

class SummaryRequest(BaseModel):
    role: str
    experience: str
    scores: list[int]
    questions: list[str]
    answers: list[str]

class SummaryResponse(BaseModel):
    overall_score: int
    strengths: list[str]
    improvements: list[str]
    verdict: str
    tip: str

sessions: dict[str, list[str]] = {}
QUESTION_COUNTS = {"fresher": 5, "mid": 6, "senior": 7}

@app.post("/start", response_model=StartResponse)
async def start_session(req: StartRequest):
    total = QUESTION_COUNTS.get(req.experience, 5)
    session_id = str(uuid.uuid4())
    prompt = f"""You are a technical interviewer. Generate the FIRST interview question for a {req.experience}-level {req.role} candidate.
Rules:
- Make it a real, specific interview question (not generic)
- Appropriate difficulty for {req.experience} level
- Respond with ONLY the question text, nothing else, no numbering, no preamble."""
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
    )
    question = response.choices[0].message.content.strip()
    sessions[session_id] = [question]
    return StartResponse(session_id=session_id, question=question, question_number=1, total_questions=total)

@app.post("/feedback", response_model=FeedbackResponse)
async def get_feedback(req: AnswerRequest):
    total = QUESTION_COUNTS.get(req.experience, 5)
    is_last = req.question_number >= total
    asked = sessions.get(req.session_id, [])
    feedback_prompt = f"""You are a strict but fair technical interviewer evaluating a candidate's answer.
Role: {req.role} ({req.experience} level)
Question: {req.question}
Candidate's Answer: {req.answer}
Respond ONLY in this exact JSON format, no markdown, no extra text:
{{
  "score": <integer 0-100>,
  "what_was_good": "<one sentence on what was strong>",
  "what_was_missing": "<one sentence on what was missing>",
  "ideal_answer_hint": "<one sentence hint about what a great answer would include>"
}}"""
    fb_response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": feedback_prompt}],
        temperature=0.3,
    )
    raw = fb_response.choices[0].message.content.strip()
    raw = re.sub(r"^```[a-z]*\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw)
    fb = json.loads(raw)
    next_question = None
    if not is_last:
        asked_str = "\n".join(f"- {q}" for q in asked)
        next_prompt = f"""You are a technical interviewer. Generate interview question #{req.question_number + 1} for a {req.experience}-level {req.role} candidate.
Already asked:
{asked_str}
Rules:
- Do NOT repeat or rephrase any already-asked question
- Make it a different topic/skill area
- Respond with ONLY the question text, nothing else."""
        nq_response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": next_prompt}],
            temperature=0.8,
        )
        next_question = nq_response.choices[0].message.content.strip()
        sessions[req.session_id] = asked + [next_question]
    return FeedbackResponse(score=fb["score"], what_was_good=fb["what_was_good"], what_was_missing=fb["what_was_missing"], ideal_answer_hint=fb["ideal_answer_hint"], next_question=next_question, is_complete=is_last)

@app.post("/summary", response_model=SummaryResponse)
async def get_summary(req: SummaryRequest):
    qa_str = "\n".join(f"Q{i+1}: {q}\nA: {a}\nScore: {s}/100" for i, (q, a, s) in enumerate(zip(req.questions, req.answers, req.scores)))
    avg = sum(req.scores) // len(req.scores) if req.scores else 0
    prompt = f"""You are a senior hiring manager reviewing a mock interview for a {req.experience}-level {req.role} role.
Interview transcript:
{qa_str}
Overall average score: {avg}/100
Respond ONLY in this exact JSON format, no markdown:
{{
  "overall_score": {avg},
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["area 1", "area 2", "area 3"],
  "verdict": "<one sentence overall verdict>",
  "tip": "<one specific actionable tip>"
}}"""
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )
    raw = response.choices[0].message.content.strip()
    raw = re.sub(r"^```[a-z]*\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw)
    data = json.loads(raw)
    data["overall_score"] = avg
    return SummaryResponse(**data)

@app.get("/health")
def health():
    return {"status": "ok"}
