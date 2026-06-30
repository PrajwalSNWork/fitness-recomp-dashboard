import { useState, useRef, useEffect } from 'react'
import { MessageCircle, Send, Loader2, Sparkles, AlertCircle } from 'lucide-react'
import { Card } from '../components.jsx'
import { sendCoachMessage } from '../services/ai.js'

const STARTERS = [
  'Why is my belly fat not going despite training?',
  'How much protein do I really need for recomp?',
  'Can I eat rice every day and still lose fat?',
  'Best beginner core exercises with zero strength?',
]

export default function CoachChat({ aiEnabled, profile, onOpenSettings }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text) => {
    const msg = text.trim()
    if (!msg || loading) return

    const userMsg = { role: 'user', content: msg }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setLoading(true)
    setError('')

    try {
      const { reply } = await sendCoachMessage({
        message: msg,
        history: messages,
        context: {
          weightKg: profile.weightKg,
          heightCm: profile.heightCm,
        },
      })
      setMessages([...nextHistory, { role: 'assistant', content: reply }])
    } catch (err) {
      setError(err.message || 'Failed to get response')
      setMessages(messages)
    } finally {
      setLoading(false)
    }
  }

  if (!aiEnabled) {
    return (
      <Card className="border-dashed border-slate-700 p-5">
        <p className="text-sm text-slate-500">
          <MessageCircle size={14} className="mr-1 inline" />
          Enable AI Coach in{' '}
          <button type="button" onClick={onOpenSettings} className="text-emerald-500/80 hover:text-emerald-400">
            Settings
          </button>{' '}
          to ask fitness &amp; nutrition questions.
        </p>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col border-violet-500/20 p-0 overflow-hidden">
      <div className="border-b border-slate-800 px-5 py-4">
        <h3 className="flex items-center gap-2 font-semibold text-white">
          <Sparkles size={18} className="text-violet-400" /> Ask the Coach
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">Fat loss, protein, workouts, Indian diet — ask anything.</p>
      </div>

      <div className="max-h-80 min-h-[12rem] overflow-y-auto px-5 py-4">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-xs text-slate-500">Try asking:</p>
            {STARTERS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="block w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-left text-xs text-slate-400 transition-colors hover:border-violet-500/30 hover:text-slate-200"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-3 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-emerald-500/20 text-emerald-100'
                  : 'bg-slate-800/80 text-slate-300'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={14} className="animate-spin" /> Coach is thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="mx-5 mb-2 flex items-center gap-2 text-xs text-rose-400">
          <AlertCircle size={12} /> {error}
        </p>
      )}

      <div className="flex gap-2 border-t border-slate-800 p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send(input)}
          placeholder="Ask about diet, training, recomp…"
          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-violet-500/40 focus:outline-none"
        />
        <button
          onClick={() => send(input)}
          disabled={loading || !input.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          aria-label="Send"
        >
          <Send size={16} />
        </button>
      </div>

      <p className="border-t border-slate-800 px-5 py-2 text-[10px] text-slate-600">
        Not medical advice. Questions are sent to Gemini via your server.
      </p>
    </Card>
  )
}
