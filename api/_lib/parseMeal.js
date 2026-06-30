import { geminiJson } from './gemini.js'
import { CATALOG_BY_ID, FOOD_CATALOG } from './foodCatalog.js'

const SYSTEM = `You are a nutrition assistant for an Indian-vegetarian-friendly fitness app.
Parse the user's meal description into structured food items with macro estimates.

Rules:
- Prefer matching items to the provided catalog by foodId when clearly the same food.
- For catalog matches: use catalog per-serving macros × servings count.
- For unknown foods: estimate reasonable macros (Indian home cooking portions).
- servings is a number (can be fractional like 0.5).
- Return ONLY valid JSON matching the schema.
- Be conservative with estimates; round macros to integers.
- Do not include items the user did not mention.`

function buildCatalogPrompt() {
  return FOOD_CATALOG.map(
    (f) => `${f.id}: ${f.name} (${f.serving}) — ${f.kcal}kcal, ${f.p}g P, ${f.c}g C, ${f.f}g F`,
  ).join('\n')
}

function normalizeItem(raw) {
  const servings = Math.max(0.25, Number(raw.servings) || 1)
  const foodId = raw.foodId && CATALOG_BY_ID[raw.foodId] ? raw.foodId : null

  if (foodId) {
    const cat = CATALOG_BY_ID[foodId]
    return {
      foodId,
      name: cat.name,
      servings,
      kcal: Math.round(cat.kcal * servings),
      protein: Math.round(cat.p * servings),
      carbs: Math.round(cat.c * servings),
      fat: Math.round(cat.f * servings),
      source: 'catalog',
    }
  }

  return {
    foodId: null,
    name: String(raw.name || 'Unknown food').slice(0, 120),
    servings,
    kcal: Math.round(Number(raw.kcal) || 0),
    protein: Math.round(Number(raw.protein) || 0),
    carbs: Math.round(Number(raw.carbs) || 0),
    fat: Math.round(Number(raw.fat) || 0),
    source: 'estimate',
  }
}

/**
 * @param {string} description - natural language meal
 * @returns {Promise<{ items: object[], summary: string, totals: object }>}
 */
export async function parseMealDescription(description) {
  const trimmed = String(description || '').trim()
  if (!trimmed || trimmed.length < 3) {
    throw new Error('Please describe what you ate (at least a few words)')
  }
  if (trimmed.length > 2000) {
    throw new Error('Description is too long (max 2000 characters)')
  }

  const userPrompt = `Food catalog (use foodId when matched):
${buildCatalogPrompt()}

User ate:
"${trimmed}"

Return JSON:
{
  "items": [
    {
      "name": "string",
      "foodId": "catalog id or null",
      "servings": 1,
      "kcal": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0
    }
  ],
  "summary": "one sentence summary"
}`

  const parsed = await geminiJson(SYSTEM, userPrompt)
  const items = (parsed.items || []).map(normalizeItem).filter((i) => i.kcal > 0 || i.protein > 0)

  if (!items.length) {
    throw new Error('Could not identify any foods. Try being more specific.')
  }

  const totals = items.reduce(
    (acc, i) => ({
      kcal: acc.kcal + i.kcal,
      protein: acc.protein + i.protein,
      carbs: acc.carbs + i.carbs,
      fat: acc.fat + i.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )

  return {
    items,
    summary: parsed.summary || `Logged ${items.length} item(s)`,
    totals,
  }
}
