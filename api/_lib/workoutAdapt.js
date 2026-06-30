import { geminiJson } from './gemini.js'

const SYSTEM = `You are a beginner-friendly home workout coach (dumbbells + calisthenics, starting from zero core strength).
Suggest small progressive adjustments based on completed sets — not overhaul the program.
Focus on: regressions vs progressions, rest times, form priorities, when to add reps vs difficulty.
Keep it practical for room/home training. Not medical advice.`

export async function getWorkoutAdaptation(payload) {
  const { workoutProgress = [], experience = 'beginner', activeDay = 'day1' } = payload

  const userPrompt = `Experience: ${experience} (zero core strength, skinny-fat recomp goal).
Currently on: ${activeDay}.
Progress this week (dayId: sets completed / total sets):
${JSON.stringify(workoutProgress, null, 2)}

Return JSON:
{
  "headline": "one line assessment",
  "adjustments": [
    {
      "exercise": "name or area",
      "action": "what to do next session",
      "reason": "brief why"
    }
  ],
  "nextWeekTip": "one sentence overall tip",
  "restDayNote": "optional note on recovery"
}

Give 2-4 adjustments. If completion is low, suggest easier regressions not more volume.`

  const parsed = await geminiJson(SYSTEM, userPrompt)
  return {
    headline: parsed.headline || 'Keep showing up — consistency beats intensity early on.',
    adjustments: (parsed.adjustments || []).slice(0, 5),
    nextWeekTip: parsed.nextWeekTip || '',
    restDayNote: parsed.restDayNote || 'Take Day 7 fully off if you trained 5-6 days.',
  }
}
