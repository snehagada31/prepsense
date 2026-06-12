const BASE = "http://localhost:8000"

export async function startSession(role, experience) {
  const res = await fetch(`${BASE}/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, experience }),
  })
  if (!res.ok) throw new Error("Failed to start session")
  return res.json()
}

export async function submitAnswer(payload) {
  const res = await fetch(`${BASE}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Failed to get feedback")
  return res.json()
}

export async function getSummary(payload) {
  const res = await fetch(`${BASE}/summary`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Failed to get summary")
  return res.json()
}
