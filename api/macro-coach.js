import { getMacroCoachSuggestions } from '../_lib/macroCoach.js'
import { withAiPost } from '../_lib/withAi.js'

export default async function handler(req, res) {
  await withAiPost(req, res, (body) => getMacroCoachSuggestions(body))
}
