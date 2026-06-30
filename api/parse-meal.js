import { parseMealDescription } from '../_lib/parseMeal.js'
import { withAiPost } from '../_lib/withAi.js'

export default async function handler(req, res) {
  await withAiPost(req, res, (body) => parseMealDescription(body.description))
}
