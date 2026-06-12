import ScoreArc from "./ScoreArc"

function ScoreBar({ score, index }) {
  const color = score >= 75 ? "bg-jade" : score >= 50 ? "bg-flame" : "bg-rose"
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] font-mono text-white/30 w-4 shrink-0">Q{index + 1}</span>
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${score}%`, transitionDelay: `${index * 80}ms` }}
        />
      </div>
      <span className="text-xs font-mono text-white/50 w-6 text-right">{score}</span>
    </div>
  )
}

export default function SummaryPanel({ summary, scores, onRestart }) {
  return (
    <div className="animate-slideUp max-w-2xl mx-auto space-y-6">

      {/* Header */}
      <div className="text-center space-y-1 pb-2">
        <p className="text-[10px] font-mono text-accent/50 uppercase tracking-[0.25em]">Session complete</p>
        <h2 className="font-display text-3xl font-bold text-white">Your Performance</h2>
      </div>

      {/* Score + bar chart */}
      <div className="bg-raised border border-border rounded-2xl p-6 flex gap-8 items-start">
        <div className="flex flex-col items-center gap-2 shrink-0">
          <ScoreArc score={summary.overall_score} size={110} />
          <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Overall</p>
        </div>
        <div className="flex-1 space-y-2.5 pt-1">
          <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.15em] mb-3">Per question</p>
          {scores.map((s, i) => <ScoreBar key={i} score={s} index={i} />)}
        </div>
      </div>

      {/* Verdict */}
      <div className="bg-accent-glow border border-accent/20 rounded-2xl px-5 py-4">
        <p className="text-[10px] font-mono text-accent/60 uppercase tracking-[0.2em] mb-1.5">Verdict</p>
        <p className="text-sm text-white/80 leading-relaxed">{summary.verdict}</p>
      </div>

      {/* Strengths + Improvements */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-raised border border-border rounded-2xl p-4 space-y-3">
          <p className="text-[10px] font-mono text-jade/70 uppercase tracking-[0.2em]">✦ Strengths</p>
          <ul className="space-y-2">
            {summary.strengths.map((s, i) => (
              <li key={i} className="text-sm text-white/70 flex gap-2 leading-snug">
                <span className="text-jade mt-0.5 shrink-0">·</span>{s}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-raised border border-border rounded-2xl p-4 space-y-3">
          <p className="text-[10px] font-mono text-flame/70 uppercase tracking-[0.2em]">△ To improve</p>
          <ul className="space-y-2">
            {summary.improvements.map((s, i) => (
              <li key={i} className="text-sm text-white/70 flex gap-2 leading-snug">
                <span className="text-flame mt-0.5 shrink-0">·</span>{s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Tip */}
      <div className="bg-raised border border-border rounded-2xl px-5 py-4 flex gap-4">
        <span className="text-accent text-xl shrink-0">◈</span>
        <div>
          <p className="text-[10px] font-mono text-accent/60 uppercase tracking-[0.2em] mb-1">Top tip before your next interview</p>
          <p className="text-sm text-white/80 leading-relaxed">{summary.tip}</p>
        </div>
      </div>

      <button
        onClick={onRestart}
        className="w-full py-3 rounded-xl border border-border hover:border-accent/40 bg-raised hover:bg-surface text-white/60 hover:text-white text-sm font-medium transition-all duration-200"
      >
        Start new session →
      </button>
    </div>
  )
}
