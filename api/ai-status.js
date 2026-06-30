import { isGeminiConfigured } from '../_lib/gemini.js'
import { AI_FEATURES } from '../_lib/withAi.js'
import { json, handleOptions } from '../_lib/withAi.js'

export default function handler(req, res) {
  if (handleOptions(req, res)) return
  if (req.method !== 'GET') {
    json(res, 405, { error: 'Method not allowed' })
    return
  }

  json(res, 200, {
    configured: isGeminiConfigured(),
    provider: 'gemini',
    features: AI_FEATURES,
  })
}
