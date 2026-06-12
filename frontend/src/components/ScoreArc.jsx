import { useEffect, useRef } from "react"

export default function ScoreArc({ score, size = 96 }) {
  const arcRef = useRef(null)
  const r = 34
  const circ = 2 * Math.PI * r   // ~213.6
  const filled = ((100 - score) / 100) * circ
  const color = score >= 75 ? "#34d399" : score >= 50 ? "#fb923c" : "#fb7185"
  const label = score >= 75 ? "Strong" : score >= 50 ? "Fair" : "Needs work"

  useEffect(() => {
    if (arcRef.current) {
      arcRef.current.style.setProperty("--target-offset", filled.toFixed(1))
      arcRef.current.style.strokeDashoffset = circ
      void arcRef.current.getBoundingClientRect()
      arcRef.current.classList.add("score-arc")
    }
  }, [score])

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#2a2a35" strokeWidth="5" />
        <circle
          ref={arcRef}
          cx="40" cy="40" r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={filled}
          transform="rotate(-90 40 40)"
          style={{ transition: "none" }}
        />
        <text x="40" y="36" textAnchor="middle" fontSize="16" fontWeight="700" fill={color} fontFamily="Clash Display">{score}</text>
        <text x="40" y="50" textAnchor="middle" fontSize="9" fill="#888" fontFamily="DM Sans">{label}</text>
      </svg>
    </div>
  )
}
