import ScoreArc from "./ScoreArc"

const rows = [
  { key: "what_was_good",      icon: "✦", color: "text-jade",   label: "What landed" },
  { key: "what_was_missing",   icon: "△", color: "text-flame",  label: "What was missing" },
  { key: "ideal_answer_hint",  icon: "◈", color: "text-accent", label: "Ideal answer hint" },
]

export default function FeedbackCard({ feedback, questionNumber }) {
  return (
    <div className="animate-popIn bg-raised border border-border rounded-2xl overflow-hidden">
      {/* Top strip */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <p className="text-[10px] font-mono text-accent/60 uppercase tracking-[0.2em] mb-0.5">Question {questionNumber} · Feedback</p>
          <p className="text-sm font-medium text-white/80">Here's how you did</p>
        </div>
        <ScoreArc score={feedback.score} size={80} />
      </div>

      {/* Feedback rows */}
      <div className="divide-y divide-border">
        {rows.map(({ key, icon, color, label }) => (
          <div key={key} className="flex gap-4 px-5 py-4">
            <span className={`${color} text-base mt-0.5 shrink-0`}>{icon}</span>
            <div className="space-y-0.5">
              <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.15em]">{label}</p>
              <p className="text-sm text-white/80 leading-relaxed">{feedback[key]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
