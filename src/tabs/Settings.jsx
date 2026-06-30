import { useState, useEffect } from 'react'
import {
  Settings as SettingsIcon,
  Sparkles,
  Shield,
  Server,
  CheckCircle2,
  XCircle,
  Loader2,
  Info,
} from 'lucide-react'
import { Card } from '../components.jsx'
import { fetchAiStatus, DEFAULT_AI_SETTINGS } from '../services/ai.js'

export default function Settings({ settings, setSettings, onBack }) {
  const [status, setStatus] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let cancelled = false
    setChecking(true)
    fetchAiStatus()
      .then((s) => {
        if (!cancelled) setStatus(s)
      })
      .catch(() => {
        if (!cancelled) setStatus({ configured: false, error: true })
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const toggle = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }))

  const serverReady = status?.configured === true
  const serverUnreachable = status?.error === true

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <SettingsIcon size={20} className="text-slate-400" /> Settings
          </h2>
          <p className="text-sm text-slate-500">AI features &amp; privacy</p>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-800"
          >
            Back
          </button>
        )}
      </div>

      {/* Server status */}
      <Card className="p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Server size={16} className="text-sky-400" /> AI Server Status
        </h3>
        {checking ? (
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 size={16} className="animate-spin" /> Checking connection…
          </p>
        ) : serverUnreachable ? (
          <div className="flex items-start gap-2 text-sm text-amber-400">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">API server not reachable</p>
              <p className="mt-1 text-slate-500">
                Run <code className="rounded bg-slate-800 px-1">npm run dev</code> (starts API + frontend) or deploy
                to Vercel with <code className="rounded bg-slate-800 px-1">GEMINI_API_KEY</code> set.
              </p>
            </div>
          </div>
        ) : serverReady ? (
          <div className="flex items-start gap-2 text-sm text-emerald-400">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Gemini is configured on the server</p>
              <p className="mt-1 text-slate-500">Provider: {status.provider || 'gemini'}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2 text-sm text-amber-400">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Gemini API key not configured</p>
              <p className="mt-1 text-slate-500">
                Add <code className="rounded bg-slate-800 px-1">GEMINI_API_KEY</code> to{' '}
                <code className="rounded bg-slate-800 px-1">.env.local</code> (local) or Vercel Environment Variables
                (production).
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* AI toggles */}
      <Card className="p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <Sparkles size={16} className="text-emerald-400" /> AI Features
        </h3>
        <div className="space-y-4">
          <ToggleRow
            label="Enable AI"
            sub="Master switch for all AI features (off by default)"
            on={settings.aiEnabled}
            onToggle={() => toggle('aiEnabled')}
            disabled={!serverReady}
          />
          <ToggleRow
            label="Natural language meal logging"
            sub="Describe meals in plain text on the Nutrition tab"
            on={settings.mealParserEnabled}
            onToggle={() => toggle('mealParserEnabled')}
            disabled={!settings.aiEnabled || !serverReady}
          />
          <ToggleRow
            label="Fill my macros coach"
            sub="AI suggestions for closing your protein and calorie gap"
            on={settings.macroCoachEnabled}
            onToggle={() => toggle('macroCoachEnabled')}
            disabled={!settings.aiEnabled || !serverReady}
          />
          <ToggleRow
            label="Ask the coach (chat)"
            sub="Q&amp;A on diet, training, and recomp on the Progress tab"
            on={settings.coachChatEnabled}
            onToggle={() => toggle('coachChatEnabled')}
            disabled={!settings.aiEnabled || !serverReady}
          />
          <ToggleRow
            label="Weekly AI review"
            sub="Analyze weight, protein, and workout trends from saved snapshots"
            on={settings.weeklySummaryEnabled}
            onToggle={() => toggle('weeklySummaryEnabled')}
            disabled={!settings.aiEnabled || !serverReady}
          />
          <ToggleRow
            label="Workout progression coach"
            sub="Adjustments based on sets you complete on the Workout tab"
            on={settings.workoutAdaptEnabled}
            onToggle={() => toggle('workoutAdaptEnabled')}
            disabled={!settings.aiEnabled || !serverReady}
          />
        </div>
        {!serverReady && !checking && (
          <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
            <Info size={14} className="mt-0.5 shrink-0" />
            Configure the server API key before enabling AI.
          </p>
        )}
      </Card>

      {/* Privacy */}
      <Card className="p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Shield size={16} className="text-violet-400" /> Privacy (Option B)
        </h3>
        <ul className="space-y-2 text-sm leading-relaxed text-slate-400">
          <li>Your Gemini API key stays on the server — never in the browser.</li>
          <li>When AI is enabled, meal descriptions, chat messages, and progress summaries are sent to Google Gemini.</li>
          <li>Food logs, workouts, and weight data stay in your browser (localStorage) unless you add a database later.</li>
          <li>Rate limit: ~50 AI requests per day per IP (abuse protection).</li>
        </ul>
      </Card>

      {/* Deploy hint */}
      <Card className="border-slate-800 bg-slate-900/40 p-5">
        <h3 className="mb-2 text-sm font-semibold text-slate-300">Deploy to Vercel</h3>
        <ol className="list-inside list-decimal space-y-1 text-sm text-slate-500">
          <li>Push this project to GitHub</li>
          <li>Import in Vercel → add env var <code className="text-slate-400">GEMINI_API_KEY</code></li>
          <li>Deploy — API routes in <code className="text-slate-400">/api</code> work automatically</li>
        </ol>
      </Card>
    </div>
  )
}

function ToggleRow({ label, sub, on, onToggle, disabled }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className={`text-sm font-medium ${disabled ? 'text-slate-500' : 'text-slate-200'}`}>{label}</p>
        <p className="text-xs text-slate-500">{sub}</p>
      </div>
      <button
        role="switch"
        aria-checked={on}
        disabled={disabled}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'
        } ${on ? 'bg-emerald-500' : 'bg-slate-700'}`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
            on ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}
