import { useState, useEffect, useRef } from "react"
import { startSession, submitAnswer, getSummary } from "./api"
import FeedbackCard from "./components/FeedbackCard"
import SummaryPanel from "./components/SummaryPanel"

const ROLES = [
  "Full Stack Developer", "Frontend Developer", "Backend Developer",
  "Data Scientist", "Machine Learning Engineer", "DevOps Engineer",
  "Product Manager", "UI/UX Designer", "Android Developer", "iOS Developer",
]

const LEVELS = [
  { value: "fresher", label: "Fresher",   sub: "0–1 yrs", qs: 5 },
  { value: "mid",     label: "Mid",       sub: "2–4 yrs", qs: 6 },
  { value: "senior",  label: "Senior",    sub: "5+ yrs",  qs: 7 },
]

const MIN_CHARS = 30
const MAX_CHARS = 1200

function Navbar() {
  return (
    <nav className="content fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border/50 backdrop-blur-md bg-canvas/80">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
          <span className="text-[10px] font-display font-bold text-canvas">P</span>
        </div>
        <span className="font-display font-semibold text-white text-sm tracking-tight">PrepSense</span>
      </div>
      <span className="text-[10px] font-mono text-white/25 uppercase tracking-[0.2em]">AI Interview Coach</span>
    </nav>
  )
}

// Setup screen
function SetupScreen({ onStart }) {
  const [role, setRole] = useState("Full Stack Developer")
  const [level, setLevel] = useState("fresher")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const selected = LEVELS.find(l => l.value === level)

  async function handleStart() {
    setLoading(true)
    setError(null)
    try {
      const data = await startSession(role, level)
onStart({
  ...data,
  sessionId: data.session_id,
  question_number: data.question_number,
  total_questions: data.total_questions,
  role,
  experience: level,
})    } catch (e) {
      setError("Could not connect to backend. Make sure uvicorn is running.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="content min-h-screen flex items-center justify-center px-6 pt-20 pb-12">
      <div className="w-full max-w-md space-y-8 animate-slideUp">

        {/* Hero */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 bg-accent-glow border border-accent/20 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="text-[10px] font-mono text-accent uppercase tracking-[0.2em]">AI powered · Free</span>
          </div>
          <h1 className="font-display text-[2.6rem] font-bold text-white leading-[1.1] tracking-tight">
            Ace your next<br />
            <span className="text-accent">interview.</span>
          </h1>
          <p className="text-sm text-white/40 leading-relaxed">
            Real questions for your exact role. Instant feedback on every answer. Know exactly where you stand.
          </p>
        </div>

        {/* Role */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">Target role</label>
          <div className="relative">
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full appearance-none bg-raised border border-border hover:border-accent/40 focus:border-accent/60 text-white rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors cursor-pointer"
            >
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-xs">▾</span>
          </div>
        </div>

        {/* Level */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">Experience level · {selected.qs} questions</label>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map(l => (
              <button
                key={l.value}
                onClick={() => setLevel(l.value)}
                className={`rounded-xl border py-3 px-2 text-center transition-all duration-200 ${
                  level === l.value
                    ? "border-accent/60 bg-accent-glow text-accent"
                    : "border-border bg-raised text-white/40 hover:border-border hover:text-white/60"
                }`}
              >
                <p className="text-sm font-semibold font-display">{l.label}</p>
                <p className="text-[10px] font-mono opacity-50 mt-0.5">{l.sub}</p>
              </button>
            ))}
          </div>
        </div>

        {/* What to expect */}
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { icon: "◈", label: "Per-answer\nfeedback" },
            { icon: "✦", label: "Score\ntracking" },
            { icon: "△", label: "Full session\nreport" },
          ].map(({ icon, label }) => (
            <div key={label} className="bg-raised border border-border rounded-xl py-3 px-2">
              <p className="text-accent text-base mb-1">{icon}</p>
              <p className="text-[10px] font-mono text-white/30 whitespace-pre-line leading-tight">{label}</p>
            </div>
          ))}
        </div>

        <button
          onClick={handleStart}
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-accent hover:bg-accent-dim text-canvas font-display font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98]"
        >
          {loading ? "Starting…" : "Begin interview →"}
        </button>

        {error && <p className="text-sm text-rose text-center">{error}</p>}
      </div>
    </div>
  )
}

// Interview screen
function InterviewScreen({ session, onComplete }) {
  const {
  sessionId,
  question: initialQ,
  question_number: initialQN,
  total_questions: totalQuestions,
  role,
  experience,
} = session
  const [question, setQuestion]     = useState(initialQ)
  const [questionNum, setQuestionNum] = useState(initialQN)
  const [answer, setAnswer]         = useState("")
  const [feedback, setFeedback]     = useState(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)
  const [history, setHistory]       = useState([])
  const textareaRef = useRef(null)

  useEffect(() => { if (!feedback) textareaRef.current?.focus() }, [feedback, question])

  const charCount = answer.length
  const charPct = Math.min((charCount / MAX_CHARS) * 100, 100)
  const tooShort = charCount < MIN_CHARS
  const progress = ((questionNum - 1) / totalQuestions) * 100

  async function handleSubmit() {
    if (tooShort || loading) return
    setLoading(true)
    setError(null)
    try {
      const fb = await submitAnswer({
        session_id: sessionId, role, experience,
        question, answer,
        question_number: questionNum,
        total_questions: totalQuestions,
      })
      setFeedback(fb)
      setHistory(h => [...h, { question, answer, score: fb.score }])
    } catch (e) {
      setError("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleNext() {
    if (feedback?.is_complete) {
      // fetch summary then call onComplete
      try {
        const allHistory = [...history]
        const sum = await getSummary({
          role, experience,
          scores: allHistory.map(h => h.score),
          questions: allHistory.map(h => h.question),
          answers: allHistory.map(h => h.answer),
        })
        onComplete(sum, allHistory.map(h => h.score))
      } catch {
        onComplete(null, history.map(h => h.score))
      }
      return
    }
    if (feedback?.next_question) {
      setQuestion(feedback.next_question)
      setQuestionNum(n => n + 1)
      setAnswer("")
      setFeedback(null)
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit()
  }

  return (
    <div className="content min-h-screen flex flex-col pt-16">
      {/* Progress */}
      <div className="h-0.5 bg-border">
        <div className="h-full bg-accent transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-8 space-y-5">

        {/* Meta row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-white/25 uppercase tracking-[0.2em]">{role}</span>
            <span className="text-white/15">·</span>
            <span className="text-[10px] font-mono text-white/25 uppercase tracking-[0.2em]">{experience}</span>
          </div>
          <span className="text-[10px] font-mono text-white/25">
            {questionNum} <span className="text-white/15">/</span> {totalQuestions}
          </span>
        </div>

        {/* Question bubble */}
        <div className="animate-slideUp bg-raised border border-border rounded-2xl p-5 space-y-1">
          <p className="text-[10px] font-mono text-accent/50 uppercase tracking-[0.2em]">Question {questionNum}</p>
          <p className="text-white font-display font-semibold text-lg leading-snug">{question}</p>
        </div>

        {/* Answer area — hide after feedback */}
        {!feedback && (
          <div className="animate-slideUp space-y-2">
            <div className="relative">
              <textarea
                ref={textareaRef}
                className="w-full h-44 bg-raised border border-border hover:border-border focus:border-accent/50 rounded-2xl p-4 text-sm text-white/80 placeholder-white/20 focus:outline-none transition-colors"
                placeholder="Type your answer… (Ctrl+Enter to submit)"
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={MAX_CHARS}
              />
            </div>

            {/* Char bar + count */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-0.5 bg-border rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${charPct > 90 ? "bg-flame" : "bg-accent/50"}`}
                  style={{ width: `${charPct}%` }}
                />
              </div>
              <span className={`text-[10px] font-mono shrink-0 ${tooShort ? "text-white/25" : "text-white/40"}`}>
                {charCount < MIN_CHARS ? `${MIN_CHARS - charCount} more chars` : `${charCount}`}
              </span>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || tooShort}
              className="w-full py-3 rounded-xl bg-accent hover:bg-accent-dim disabled:opacity-30 disabled:cursor-not-allowed text-canvas font-display font-bold text-sm transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {loading
                ? <><span className="w-3.5 h-3.5 border-2 border-canvas/40 border-t-canvas rounded-full animate-spin" /> Analyzing answer…</>
                : "Submit answer"}
            </button>
            {error && <p className="text-sm text-rose text-center">{error}</p>}
          </div>
        )}

        {/* Feedback */}
        {feedback && (
          <div className="space-y-3">
            <FeedbackCard feedback={feedback} questionNumber={questionNum} />
            <button
              onClick={handleNext}
              className="w-full py-3 rounded-xl bg-accent hover:bg-accent-dim text-canvas font-display font-bold text-sm transition-all duration-200 active:scale-[0.99]"
            >
              {feedback.is_complete ? "See full results →" : "Next question →"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Root app
export default function App() {
  const [screen, setScreen]   = useState("setup")   // setup | interview | summary
  const [session, setSession] = useState(null)
  const [summary, setSummary] = useState(null)
  const [scores, setScores]   = useState([])

  function handleStart(data) {
    setSession(data)
    setScreen("interview")
  }

  function handleComplete(sum, finalScores) {
    setSummary(sum)
    setScores(finalScores)
    setScreen("summary")
  }

  function handleRestart() {
    setScreen("setup")
    setSession(null)
    setSummary(null)
    setScores([])
  }

  return (
    <div className="grain">
      <div className="glow-blob" />
      <Navbar />
      {screen === "setup" && <SetupScreen onStart={handleStart} />}
      {screen === "interview" && session && (
        <InterviewScreen session={session} onComplete={handleComplete} />
      )}
      {screen === "summary" && summary && (
        <div className="content min-h-screen pt-20 px-6 pb-12">
          <SummaryPanel summary={summary} scores={scores} onRestart={handleRestart} />
        </div>
      )}
    </div>
  )
}
