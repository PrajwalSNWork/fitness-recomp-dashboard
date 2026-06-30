/**
 * Local dev API server — mirrors all Vercel /api routes for `npm run dev`.
 */
import http from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { parseMealDescription } from '../api/_lib/parseMeal.js'
import { getMacroCoachSuggestions } from '../api/_lib/macroCoach.js'
import { coachChat } from '../api/_lib/coachChat.js'
import { getWeeklySummary } from '../api/_lib/weeklySummary.js'
import { getWorkoutAdaptation } from '../api/_lib/workoutAdapt.js'
import { isGeminiConfigured } from '../api/_lib/gemini.js'
import { checkRateLimit } from '../api/_lib/rateLimit.js'
import { AI_FEATURES } from '../api/_lib/withAi.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.API_PORT) || 3001

function loadEnvLocal() {
  const envPath = join(__dirname, '..', '.env.local')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let val = trimmed.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnvLocal()

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (c) => {
      data += c
      if (data.length > 100_000) reject(new Error('Body too large'))
    })
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {})
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

async function handleAiPost(req, res, handler) {
  if (!isGeminiConfigured()) {
    send(res, 503, { error: 'GEMINI_API_KEY not set. Add it to .env.local or Vercel env vars.' })
    return
  }
  const ip = req.socket.remoteAddress || 'local'
  const rate = checkRateLimit(ip)
  if (!rate.allowed) {
    send(res, 429, { error: 'Daily AI limit reached', limit: rate.limit })
    return
  }
  try {
    const body = await readBody(req)
    const result = await handler(body)
    send(res, 200, { ...result, rateLimit: { remaining: rate.remaining, limit: rate.limit } })
  } catch (err) {
    send(res, 400, { error: err.message || 'Request failed' })
  }
}

const POST_ROUTES = {
  '/api/parse-meal': (b) => parseMealDescription(b.description),
  '/api/macro-coach': getMacroCoachSuggestions,
  '/api/chat': coachChat,
  '/api/weekly-summary': getWeeklySummary,
  '/api/workout-adapt': getWorkoutAdaptation,
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)

  if (req.method === 'OPTIONS') {
    send(res, 204, {})
    return
  }

  if (url.pathname === '/api/ai-status' && req.method === 'GET') {
    send(res, 200, { configured: isGeminiConfigured(), provider: 'gemini', features: AI_FEATURES })
    return
  }

  const postHandler = POST_ROUTES[url.pathname]
  if (postHandler && req.method === 'POST') {
    await handleAiPost(req, res, postHandler)
    return
  }

  send(res, 404, { error: 'Not found' })
})

server.listen(PORT, () => {
  const ok = isGeminiConfigured()
  console.log(`[dev-api] http://localhost:${PORT}`)
  console.log(`[dev-api] Routes: ${Object.keys(POST_ROUTES).join(', ')}`)
  console.log(`[dev-api] Gemini: ${ok ? 'configured' : 'NOT configured — add GEMINI_API_KEY to .env.local'}`)
})
