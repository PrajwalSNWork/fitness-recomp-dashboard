// In-memory rate limit (resets on cold start — fine for Phase 1 hobby use).
const buckets = new Map()
const DAILY_LIMIT = 50

export function checkRateLimit(ip) {
  const day = new Date().toISOString().slice(0, 10)
  const key = `${ip}:${day}`
  const count = buckets.get(key) || 0
  if (count >= DAILY_LIMIT) {
    return { allowed: false, remaining: 0, limit: DAILY_LIMIT }
  }
  buckets.set(key, count + 1)
  return { allowed: true, remaining: DAILY_LIMIT - count - 1, limit: DAILY_LIMIT }
}
