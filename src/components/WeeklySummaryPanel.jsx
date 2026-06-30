import { useState } from 'react'
import { BarChart3, Loader2, Sparkles, AlertCircle, Trophy, Focus } from 'lucide-react'
import { Card } from '../components.jsx'
import { fetchWeeklySummary } from '../services/ai.js'

export default function WeeklySummaryPanel({ aiEnabled, payload, onOpenSettings }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleAnalyze = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchWeeklySummary(payload)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  if (!aiEnabled) {
    return (
      <Card className="border-dashed border-slate-700 p-4">
        <p className="text-sm text-slate-500">
          Enable weekly AI analysis in{' '}
          <button type="button" onClick={onOpenSettings} className="text-emerald-500/80 hover:text-emerald-400">
            Settings
          </button>
          .
        </p>
      </Card>
    )
  }

  return (
    <Card className="border-amber-500/20 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-white">
          <BarChart3 size={18} className="text-amber-400" /> Weekly AI Review
        </h3>
      </div>
      <p className="mb-3 text-sm text-slate-500">
        Analyzes your weight log, protein intake, and workout completion from saved daily snapshots.
      </p>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="flex items-center gap-2 rounded-xl bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 disabled:opacity-50"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {loading ? 'Analyzing your week…' : 'Analyze my week'}
      </button>

      {error && (
        <p className="mt-3 flex items-center gap-2 text-sm text-rose-400">
          <AlertCircle size={14} /> {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-4 animate-fade-in">
          <p className="text-sm leading-relaxed text-slate-300">{result.summary}</p>
          {result.recompSignal && (
            <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">{result.recompSignal}</p>
          )}
          {result.wins?.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Trophy size={12} className="text-emerald-400" /> Wins
              </p>
              <ul className="space-y-1">
                {result.wins.map((w, i) => (
                  <li key={i} className="text-sm text-slate-400">• {w}</li>
                ))}
              </ul>
            </div>
          )}
          {result.focus?.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Focus size={12} className="text-sky-400" /> Focus next week
              </p>
              <ul className="space-y-1">
                {result.focus.map((f, i) => (
                  <li key={i} className="text-sm text-slate-400">• {f}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
