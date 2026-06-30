import { useState } from 'react'
import { Target, Loader2, Sparkles, AlertCircle, ChevronRight } from 'lucide-react'
import { Card } from '../components.jsx'
import { fetchMacroCoach } from '../services/ai.js'

export default function MacroCoach({ aiEnabled, consumed, targets, profile, onOpenSettings }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const remaining = {
    protein: Math.max(0, Math.round(targets.protein - consumed.protein)),
    kcal: Math.max(0, Math.round(targets.kcal - consumed.kcal)),
  }

  const handleFetch = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchMacroCoach({
        consumed,
        targets,
        profile: { weightKg: profile.weightKg, heightCm: profile.heightCm },
      })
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
          <Target size={14} className="mr-1 inline text-slate-600" />
          Enable AI in{' '}
          <button type="button" onClick={onOpenSettings} className="text-emerald-500/80 hover:text-emerald-400">
            Settings
          </button>{' '}
          for personalized macro fill suggestions.
        </p>
      </Card>
    )
  }

  return (
    <Card className="border-sky-500/20 p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold text-white">
          <Target size={18} className="text-sky-400" /> Fill My Macros
        </h3>
        <span className="text-xs text-slate-500">
          Need <span className="font-semibold text-emerald-400">{remaining.protein}g</span> protein
        </span>
      </div>

      <button
        onClick={handleFetch}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 py-2.5 text-sm font-semibold text-sky-300 transition-colors hover:bg-sky-500/20 disabled:opacity-50"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {loading ? 'Building suggestions…' : 'What should I eat next?'}
      </button>

      {error && (
        <p className="mt-3 flex items-center gap-2 text-sm text-rose-400">
          <AlertCircle size={14} /> {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3 animate-fade-in">
          <p className="text-sm font-medium text-emerald-400">{result.headline}</p>
          {result.suggestions?.map((s, i) => (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
              <p className="flex items-center gap-1 font-medium text-white">
                <ChevronRight size={14} className="text-sky-400" /> {s.title}
              </p>
              <p className="mt-1 text-sm text-slate-400">{s.foods?.join(' + ')}</p>
              <p className="mt-1 text-xs text-slate-500">
                ~{s.estimatedProtein}g protein · ~{s.estimatedKcal} kcal — {s.why}
              </p>
            </div>
          ))}
          {result.tip && (
            <p className="text-xs leading-relaxed text-slate-500">{result.tip}</p>
          )}
        </div>
      )}
    </Card>
  )
}
