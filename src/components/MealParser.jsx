import { useState, useEffect } from 'react'
import { Sparkles, Loader2, Check, AlertCircle, Trash2 } from 'lucide-react'
import { Card } from '../components.jsx'
import { parseMealWithAi } from '../services/ai.js'

export default function MealParser({ aiEnabled, onApplyItems, aiEntries = [], onRemoveAiEntry }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    setPreview(null)
    setError('')
  }, [text])

  const handleParse = async () => {
    if (!text.trim()) return
    setLoading(true)
    setError('')
    setPreview(null)
    try {
      const result = await parseMealWithAi(text.trim())
      setPreview(result)
    } catch (err) {
      setError(err.message || 'Failed to parse meal')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    if (!preview?.items?.length) return
    onApplyItems(preview.items)
    setText('')
    setPreview(null)
  }

  if (!aiEnabled) {
    return (
      <Card className="border-dashed border-slate-700 p-5">
        <div className="flex items-start gap-3">
          <Sparkles size={20} className="mt-0.5 shrink-0 text-slate-500" />
          <div>
            <p className="font-medium text-slate-300">AI Meal Logger</p>
            <p className="mt-1 text-sm text-slate-500">
              Enable AI in Settings to describe meals in plain language — e.g. &quot;2 roti, 1 katori dal,
              half plate rice&quot;.
            </p>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="border-emerald-500/20 p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={18} className="text-emerald-400" />
        <h3 className="font-semibold text-white">AI Meal Logger</h3>
      </div>
      <p className="mb-3 text-sm text-slate-500">
        Describe what you ate in your own words. Gemini estimates macros and adds them to today&apos;s log.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='e.g. "2 chapati, sprouts bhaji, 1 katori rice, 2 eggs"'
        rows={3}
        className="w-full resize-none rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={handleParse}
          disabled={loading || !text.trim()}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? 'Analyzing…' : 'Parse with AI'}
        </button>
        {preview && (
          <button
            onClick={handleApply}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20 active:scale-95"
          >
            <Check size={16} /> Add to log
          </button>
        )}
      </div>

      {error && (
        <p className="mt-3 flex items-start gap-2 text-sm text-rose-400">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      {preview && (
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="mb-3 text-sm text-slate-400">{preview.summary}</p>
          <ul className="space-y-2">
            {preview.items.map((item, i) => (
              <li key={i} className="flex items-center justify-between text-sm">
                <span className="text-slate-200">
                  {item.name}
                  {item.servings !== 1 && (
                    <span className="text-slate-500"> ×{item.servings}</span>
                  )}
                  {item.source === 'estimate' && (
                    <span className="ml-1 text-xs text-amber-500/80">(est.)</span>
                  )}
                </span>
                <span className="tabular-nums text-slate-400">
                  {item.kcal} kcal · {item.protein}P
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-slate-800 pt-3 text-xs text-slate-500">
            Total: {preview.totals.kcal} kcal · {preview.totals.protein}g P · {preview.totals.carbs}g C ·{' '}
            {preview.totals.fat}g F
            {preview.rateLimit && (
              <span className="ml-2">· {preview.rateLimit.remaining} AI calls left today</span>
            )}
          </p>
        </div>
      )}

      {aiEntries.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            AI-logged today ({aiEntries.length})
          </p>
          <ul className="space-y-1.5">
            {aiEntries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/40 px-3 py-2 text-sm"
              >
                <span className="flex items-center gap-2 text-slate-300">
                  <span>🤖</span>
                  {entry.name}
                  <span className="text-xs text-slate-500">
                    {entry.kcal} kcal · {entry.protein}P
                  </span>
                </span>
                <button
                  onClick={() => onRemoveAiEntry(entry.id)}
                  className="text-slate-500 transition-colors hover:text-rose-400"
                  aria-label={`Remove ${entry.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-slate-600">
        AI estimates are approximate — not medical advice. Meal text is sent to Google Gemini via your server.
      </p>
    </Card>
  )
}
