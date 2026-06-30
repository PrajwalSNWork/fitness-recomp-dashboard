const API_BASE = import.meta.env.VITE_API_BASE || ''

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export async function fetchAiStatus() {
  return apiFetch('/api/ai-status')
}

export async function parseMealWithAi(description) {
  return apiFetch('/api/parse-meal', {
    method: 'POST',
    body: JSON.stringify({ description }),
  })
}

export async function fetchMacroCoach(payload) {
  return apiFetch('/api/macro-coach', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function sendCoachMessage(payload) {
  return apiFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchWeeklySummary(payload) {
  return apiFetch('/api/weekly-summary', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchWorkoutAdaptation(payload) {
  return apiFetch('/api/workout-adapt', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export const DEFAULT_AI_SETTINGS = {
  aiEnabled: false,
  mealParserEnabled: true,
  macroCoachEnabled: true,
  coachChatEnabled: true,
  weeklySummaryEnabled: true,
  workoutAdaptEnabled: true,
}
