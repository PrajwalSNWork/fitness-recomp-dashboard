import { geminiJson } from './gemini.js'
import { FOOD_CATALOG } from './foodCatalog.js'

const SYSTEM = `You are a sports nutrition coach for an Indian-vegetarian-friendly body recomposition app.
The user needs practical food combos to hit remaining daily macros — not a rigid meal plan.
Prefer: eggs, dal, sprouts, chana, paneer, curd, whey, rice, chapati, bhaji.
Keep suggestions realistic for home cooking. Be concise. Not medical advice.`

export async function getMacroCoachSuggestions(payload) {
  const { consumed = {}, targets = {}, profile = {} } = payload

  const remaining = {
    kcal: Math.max(0, Math.round((targets.kcal || 0) - (consumed.kcal || 0))),
    protein: Math.max(0, Math.round((targets.protein || 0) - (consumed.protein || 0))),
    carbs: Math.max(0, Math.round((targets.carbs || 0) - (consumed.carbs || 0))),
    fat: Math.max(0, Math.round((targets.fat || 0) - (consumed.fat || 0))),
  }

  if (remaining.protein <= 5 && remaining.kcal <= 100) {
    return {
      remaining,
      headline: 'You are at or near your targets for today — well done.',
      suggestions: [],
      tip: 'Focus on consistency tomorrow. Hit protein early in the day.',
    }
  }

  const catalog = FOOD_CATALOG.slice(0, 20)
    .map((f) => `${f.id}: ${f.name} (${f.serving}) — ${f.p}g P per serving`)
    .join('\n')

  const userPrompt = `Profile: ${profile.weightKg || 74}kg, goal: body recomposition, mostly vegetarian.

Eaten today: ${consumed.kcal || 0} kcal, ${consumed.protein || 0}g protein, ${consumed.carbs || 0}g carbs, ${consumed.fat || 0}g fat.

Targets: ${targets.kcal || 0} kcal, ${targets.protein || 0}g protein, ${targets.carbs || 0}g carbs, ${targets.fat || 0}g fat.

Remaining: ${remaining.kcal} kcal, ${remaining.protein}g protein (PRIORITY), ${remaining.carbs}g carbs, ${remaining.fat}g fat.

Available foods (reference):
${catalog}

Return JSON:
{
  "headline": "one encouraging line about the biggest gap (usually protein)",
  "suggestions": [
    {
      "title": "short name e.g. Evening protein top-up",
      "foods": ["2 eggs", "1 katori curd"],
      "estimatedProtein": 20,
      "estimatedKcal": 250,
      "why": "one sentence why this helps"
    }
  ],
  "tip": "one actionable tip for rest of day"
}

Give 2-3 suggestions. Prioritize closing the protein gap.`

  const parsed = await geminiJson(SYSTEM, userPrompt)
  return {
    remaining,
    headline: parsed.headline || `You still need ~${remaining.protein}g protein today.`,
    suggestions: (parsed.suggestions || []).slice(0, 4),
    tip: parsed.tip || 'Add a protein source to your next meal.',
  }
}
