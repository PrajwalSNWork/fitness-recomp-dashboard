import { isGeminiConfigured } from './gemini.js'
import { checkRateLimit } from './rateLimit.js'
import { json, readJsonBody, getClientIp } from './http.js'

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    json(res, 204, {})
    return true
  }
  return false
}

/**
 * Wrap a Vercel API route with Gemini check, rate limit, and JSON body parsing.
 */
export async function withAiPost(req, res, handler) {
  if (handleOptions(req, res)) return
  if (req.method !== 'POST') {
    json(res, 405, { error: 'Method not allowed' })
    return
  }
  if (!isGeminiConfigured()) {
    json(res, 503, {
      error: 'AI is not configured. Set GEMINI_API_KEY in Vercel environment variables.',
    })
    return
  }

  const ip = getClientIp(req)
  const rate = checkRateLimit(ip)
  if (!rate.allowed) {
    json(res, 429, { error: 'Daily AI request limit reached. Try again tomorrow.', limit: rate.limit })
    return
  }

  try {
    const body = await readJsonBody(req)
    const result = await handler(body)
    json(res, 200, { ...result, rateLimit: { remaining: rate.remaining, limit: rate.limit } })
  } catch (err) {
    json(res, 400, { error: err.message || 'Request failed' })
  }
}

export const AI_FEATURES = [
  'parse-meal',
  'macro-coach',
  'chat',
  'weekly-summary',
  'workout-adapt',
]
