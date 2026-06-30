import { useState, useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { TrendingDown, BookOpen, ChevronDown, GraduationCap, Scale, Plus } from 'lucide-react'
import { Card } from '../components.jsx'
import CoachChat from '../components/CoachChat.jsx'
import WeeklySummaryPanel from '../components/WeeklySummaryPanel.jsx'
import { EDU_CARDS, WEIGHT_HISTORY, PROFILE } from '../data.js'
import { formatWeightChartData } from '../utils/progress.js'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs shadow-2xl">
      <p className="mb-1 font-semibold text-slate-300">{label}</p>
      {payload.map((p) =>
        p.value != null ? (
          <p key={p.dataKey} style={{ color: p.color }}>
            {p.name}: <span className="font-semibold">{p.value}{p.dataKey === 'weight' ? ' kg' : '%'}</span>
          </p>
        ) : null,
      )}
    </div>
  )
}

export default function Progress({
  weightLog,
  onAddWeight,
  aiCoachEnabled,
  aiWeeklyEnabled,
  weeklyPayload,
  onOpenSettings,
}) {
  const [openCard, setOpenCard] = useState('protein')
  const [weightInput, setWeightInput] = useState('')
  const [bodyFatInput, setBodyFatInput] = useState('')

  const chartData = useMemo(
    () => formatWeightChartData(weightLog, WEIGHT_HISTORY),
    [weightLog],
  )

  const hasUserData = weightLog.length > 0
  const start = chartData[0]
  const end = chartData[chartData.length - 1]
  const weightDelta = start && end ? (end.weight - start.weight).toFixed(1) : '—'
  const fatDelta =
    start?.bodyFat != null && end?.bodyFat != null
      ? (end.bodyFat - start.bodyFat).toFixed(1)
      : null

  const handleAddWeight = () => {
    const w = parseFloat(weightInput)
    if (!w || w < 40 || w > 200) return
    const bf = bodyFatInput ? parseFloat(bodyFatInput) : null
    onAddWeight(w, bf)
    setWeightInput('')
    setBodyFatInput('')
  }

  const yDomain = useMemo(() => {
    const weights = chartData.map((d) => d.weight)
    const min = Math.min(...weights) - 1
    const max = Math.max(...weights) + 1
    return [Math.floor(min), Math.ceil(max)]
  }, [chartData])

  const hasBodyFat = chartData.some((d) => d.bodyFat != null)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Weight log entry */}
      <Card className="p-5 sm:p-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
          <Scale size={18} className="text-emerald-400" /> Log Your Weight
        </h2>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs text-slate-500">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="74.0"
              className="w-28 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-white focus:border-emerald-500/40 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Body fat % (optional)</label>
            <input
              type="number"
              step="0.1"
              value={bodyFatInput}
              onChange={(e) => setBodyFatInput(e.target.value)}
              placeholder="20"
              className="w-24 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-white focus:border-emerald-500/40 focus:outline-none"
            />
          </div>
          <button
            onClick={handleAddWeight}
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 active:scale-95"
          >
            <Plus size={16} /> Add entry
          </button>
        </div>
        {hasUserData && (
          <p className="mt-2 text-xs text-slate-500">{weightLog.length} entries logged — chart updates below.</p>
        )}
      </Card>

      {/* Chart */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <TrendingDown size={18} className="text-emerald-400" /> Body Recomposition Trend
            </h2>
            <p className="text-sm text-slate-500">
              {hasUserData ? 'Your logged progress' : 'Sample recomp trend — log weight above to track yours'}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl bg-slate-800/50 px-3 py-2 text-center">
              <p className="text-lg font-bold tabular-nums text-emerald-400">{weightDelta} kg</p>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Weight</p>
            </div>
            {fatDelta != null && (
              <div className="rounded-xl bg-slate-800/50 px-3 py-2 text-center">
                <p className="text-lg font-bold tabular-nums text-sky-400">{fatDelta}%</p>
                <p className="text-[10px] uppercase tracking-wide text-slate-500">Body Fat</p>
              </div>
            )}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="week" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                yAxisId="left"
                stroke="#475569"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={yDomain}
              />
              {hasBodyFat && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#475569"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  domain={['auto', 'auto']}
                />
              )}
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="weight"
                name="Weight"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#10b981' }}
                activeDot={{ r: 5 }}
              />
              {hasBodyFat && (
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="bodyFat"
                  name="Body Fat"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={{ r: 3, fill: '#38bdf8' }}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* AI panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        <WeeklySummaryPanel
          aiEnabled={aiWeeklyEnabled}
          payload={weeklyPayload}
          onOpenSettings={onOpenSettings}
        />
        <CoachChat
          aiEnabled={aiCoachEnabled}
          profile={PROFILE}
          onOpenSettings={onOpenSettings}
        />
      </div>

      {/* Education */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
          <GraduationCap size={18} className="text-amber-400" /> The Truth About Fat Loss
        </h2>
        <div className="space-y-2.5">
          {EDU_CARDS.map((card) => {
            const open = openCard === card.id
            return (
              <Card key={card.id} className={`overflow-hidden transition-all ${open ? 'ring-1 ring-amber-500/30' : ''}`}>
                <button
                  onClick={() => setOpenCard(open ? null : card.id)}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <div className="rounded-lg bg-amber-500/10 p-2">
                    <BookOpen size={16} className="text-amber-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white">{card.title}</p>
                    <p className="truncate text-sm text-slate-500">{card.summary}</p>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <div className="animate-fade-in border-t border-slate-800 px-4 py-4 pl-[3.75rem]">
                    <p className="text-sm leading-relaxed text-slate-400">{card.body}</p>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
