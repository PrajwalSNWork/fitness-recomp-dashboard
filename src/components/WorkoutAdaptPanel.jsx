import { useState } from 'react'
import { TrendingUp, Loader2, Sparkles, AlertCircle, Dumbbell } from 'lucide-react'
import { Card } from '../components.jsx'
import { fetchWorkoutAdaptation } from '../services/ai.js'

export default function WorkoutAdaptPanel({ aiEnabled, payload, onOpenSettings }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleAdapt = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchWorkoutAdaptation(payload)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to get suggestions')
    } finally {
      setLoading(false)
    }
  }

  if (!aiEnabled) {
    return (
      <Card className="border-dashed border-slate-700 p-4">
        <p className="text-sm text-slate-500">
          Enable workout AI in{' '}
          <button type="button" onClick={onOpenSettings} className="text-emerald-500/80 hover:text-emerald-400">
            Settings
          </button>{' '}
          for progression suggestions.
        </p>
      </Card>
    )
  }

  return (
    <Card className="border-teal-500/20 p-5">
      <h3 className="mb-2 flex items-center gap-2 font-semibold text-white">
        <TrendingUp size={18} className="text-teal-400" /> AI Progression Coach
      </h3>
      <p className="mb-3 text-sm text-slate-500">
        Based on sets you&apos;ve completed, get beginner-friendly adjustments for your next sessions.
      </p>

      <button
        onClick={handleAdapt}
        disabled={loading}
        className="flex items-center gap-2 rounded-xl bg-teal-500/15 px-4 py-2.5 text-sm font-semibold text-teal-300 transition-colors hover:bg-teal-500/25 disabled:opacity-50"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {loading ? 'Reviewing your progress…' : 'Suggest next-week adjustments'}
      </button>

      {error && (
        <p className="mt-3 flex items-center gap-2 text-sm text-rose-400">
          <AlertCircle size={14} /> {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3 animate-fade-in">
          <p className="font-medium text-teal-400">{result.headline}</p>
          {result.adjustments?.map((a, i) => (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
              <p className="flex items-center gap-1.5 text-sm font-medium text-white">
                <Dumbbell size={13} className="text-teal-400" /> {a.exercise}
              </p>
              <p className="mt-1 text-sm text-emerald-400/90">{a.action}</p>
              <p className="mt-0.5 text-xs text-slate-500">{a.reason}</p>
            </div>
          ))}
          {result.nextWeekTip && (
            <p className="text-xs text-slate-400">{result.nextWeekTip}</p>
          )}
          {result.restDayNote && (
            <p className="text-xs text-slate-600">{result.restDayNote}</p>
          )}
        </div>
      )}
    </Card>
  )
}
