import { getWorkoutAdaptation } from '../_lib/workoutAdapt.js'
import { withAiPost } from '../_lib/withAi.js'

export default async function handler(req, res) {
  await withAiPost(req, res, (body) => getWorkoutAdaptation(body))
}
