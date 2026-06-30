import { geminiJson } from './gemini.js'

const SYSTEM = `You are a body recomposition analyst. Interpret weekly progress data for someone doing home workouts and tracking nutrition.
Focus on: recomp patterns (scale flat but composition improving), protein consistency, workout adherence, what to adjust next week.
Be honest but encouraging. Not medical advice. Under 200 words for summary.`

export async function getWeeklySummary(payload) {
  const {
    weightLog = [],
    avgProtein = 0,
    proteinTarget = 155,
    workoutStats = {},
    daysTracked = 0,
  } = payload

  const userPrompt = `Weekly data:
- Weight entries (${weightLog.length}): ${JSON.stringify(weightLog.slice(-7))}
- Avg daily protein: ${Math.round(avgProtein)}g (target ${proteinTarget}g)
- Days with food logged: ${daysTracked}
- Workout completion: ${JSON.stringify(workoutStats)}

Return JSON:
{
  "summary": "2-3 sentence overview of the week",
  "wins": ["win 1", "win 2"],
  "focus": ["priority 1 for next week", "priority 2"],
  "recompSignal": "one sentence on whether this looks like healthy recomp"
}`

  const parsed = await geminiJson(SYSTEM, userPrompt)
  return {
    summary: parsed.summary || 'Keep logging consistently for better insights.',
    wins: parsed.wins || [],
    focus: parsed.focus || [],
    recompSignal: parsed.recompSignal || '',
  }
}
