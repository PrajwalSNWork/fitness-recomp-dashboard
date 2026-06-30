import { geminiJson } from './gemini.js'

const SYSTEM = `You are Recomp Coach — a knowledgeable, concise fitness and nutrition assistant.
Topics: body recomposition, skinny-fat physique, home dumbbell + calisthenics training, Indian vegetarian diet, protein intake, spot reduction myth, progressive overload, beginner core work.
Rules:
- Evidence-based, practical, encouraging tone.
- Not a doctor — no medical diagnoses or prescriptions.
- Keep answers under 150 words unless the question needs more detail.
- If asked about spot reduction, explain systemic fat loss clearly.`

const EDU_SNIPPETS = `
- Spot reduction is a myth; fat loss is systemic.
- Skinny-fat fix: slight deficit + high protein + resistance training.
- At 74kg/6ft, priority is muscle not extreme cutting.
- Beginner core: dead bug, bird dog, knee plank before hard crunches.
- Indian veg protein: dal, sprouts, chana, paneer, eggs, curd, whey.
`

export async function coachChat(payload) {
  const { message, history = [], context = {} } = payload
  const trimmed = String(message || '').trim()
  if (!trimmed || trimmed.length < 2) throw new Error('Please enter a question')
  if (trimmed.length > 1500) throw new Error('Question too long (max 1500 characters)')

  const historyText = history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content}`)
    .join('\n')

  const userPrompt = `Context:
Profile: ${context.weightKg || 74}kg, ${context.heightCm || 183}cm, goal: body recomposition.
${context.extra || ''}

Knowledge base:
${EDU_SNIPPETS}

Recent chat:
${historyText || '(none)'}

User question: "${trimmed}"

Return JSON: { "reply": "your answer as plain text" }`

  const parsed = await geminiJson(SYSTEM, userPrompt)
  return { reply: parsed.reply || 'I could not generate a response. Please try again.' }
}
