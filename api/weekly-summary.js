import { getWeeklySummary } from '../_lib/weeklySummary.js'
import { withAiPost } from '../_lib/withAi.js'

export default async function handler(req, res) {
  await withAiPost(req, res, (body) => getWeeklySummary(body))
}
