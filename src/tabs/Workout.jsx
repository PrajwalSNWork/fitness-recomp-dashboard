import { useState, useEffect, useRef } from 'react'
import {
  Dumbbell,
  ChevronDown,
  Lightbulb,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Check,
  Baby,
  TrendingUp,
} from 'lucide-react'
import { Card, ACCENTS } from '../components.jsx'
import WorkoutAdaptPanel from '../components/WorkoutAdaptPanel.jsx'
import { WORKOUTS } from '../data.js'

function format(secs) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// Stopwatch + quick rest-timer presets.
function WorkoutTimer() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [restMode, setRestMode] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (restMode) {
            if (s <= 1) {
              setRunning(false)
              return 0
            }
            return s - 1
          }
          return s + 1
        })
      }, 1000)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, restMode])

  const startRest = (secs) => {
    setRestMode(true)
    setSeconds(secs)
    setRunning(true)
  }

  const reset = () => {
    setRunning(false)
    setRestMode(false)
    setSeconds(0)
  }

  const danger = restMode && seconds <= 5 && seconds > 0

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
        <Timer size={18} className="text-emerald-400" />
        {restMode ? 'Rest Timer' : 'Stopwatch'}
      </h2>

      <div className="flex flex-col items-center">
        <div
          className={`font-mono text-5xl font-bold tabular-nums tracking-tight transition-colors sm:text-6xl ${
            danger ? 'animate-pulse text-rose-400' : 'text-white'
          }`}
        >
          {format(seconds)}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            className={`flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-90 ${
              running ? 'bg-amber-500 shadow-amber-500/20' : 'bg-emerald-500 shadow-emerald-500/20'
            }`}
          >
            {running ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
          </button>
          <button
            onClick={reset}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-300 transition-transform active:scale-90 hover:bg-slate-700"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        <div className="mt-5 flex w-full flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-slate-500">Quick rest:</span>
          {[45, 60, 75, 90].map((s) => (
            <button
              key={s}
              onClick={() => startRest(s)}
              className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-400"
            >
              {s}s
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}

function ExerciseRow({ exercise, accent, exIndex, checked, onToggleSet }) {
  const [open, setOpen] = useState(false)
  const setsArr = Array.from({ length: exercise.sets })
  const doneCount = setsArr.filter((_, i) => checked[`${exIndex}-${i}`]).length
  const allDone = doneCount === exercise.sets

  return (
    <div className={`rounded-xl border bg-slate-800/30 transition-all ${allDone ? accent.border : 'border-slate-800'}`}>
      <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
        {/* Thumbnail */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-slate-950"
          aria-label={`Show ${exercise.name} demo`}
        >
          <img
            src={`/exercises/${exercise.img}.png`}
            alt={exercise.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-white">{exercise.name}</p>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500">
            <span>
              <span className={accent.text}>{exercise.sets}</span> sets
            </span>
            <span>
              <span className={accent.text}>{exercise.reps}</span> reps
            </span>
            <span>
              rest <span className={accent.text}>{exercise.rest}</span>
            </span>
          </div>
        </div>

        {/* Per-set checkboxes */}
        <div className="flex items-center gap-1.5">
          {setsArr.map((_, i) => {
            const isDone = !!checked[`${exIndex}-${i}`]
            return (
              <button
                key={i}
                onClick={() => onToggleSet(`${exIndex}-${i}`)}
                aria-label={`Set ${i + 1}`}
                className={`flex h-7 w-7 items-center justify-center rounded-md border text-xs font-semibold transition-all active:scale-90 ${
                  isDone
                    ? `${accent.bg} border-transparent text-white`
                    : 'border-slate-600 text-slate-500 hover:border-slate-500'
                }`}
              >
                {isDone ? <Check size={14} /> : i + 1}
              </button>
            )
          })}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-slate-800 ${accent.text}`}
        >
          Demo
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <div className="animate-fade-in space-y-3 border-t border-slate-800 p-4">
          {/* Full demo image */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <img
              src={`/exercises/${exercise.img}.png`}
              alt={`${exercise.name} demonstration`}
              className="mx-auto max-h-56 w-full object-contain"
            />
          </div>

          {exercise.beginner && (
            <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sky-400">
                <Baby size={13} /> Start Here (Beginner)
              </p>
              <p className="text-sm leading-relaxed text-slate-300">{exercise.beginner}</p>
            </div>
          )}

          <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-400">
            <Lightbulb size={15} className="mt-0.5 shrink-0 text-amber-400" />
            {exercise.tip}
          </p>

          {exercise.progression && (
            <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
              <TrendingUp size={14} className="mt-0.5 shrink-0 text-emerald-400" />
              <span>
                <span className="font-medium text-emerald-400">Progress: </span>
                {exercise.progression}
              </span>
            </p>
          )}
        </div>
      )}

      {allDone && (
        <div className={`border-t border-slate-800 px-4 py-1.5 text-right text-xs font-medium ${accent.text}`}>
          All sets complete
        </div>
      )}
    </div>
  )
}

export default function Workout({
  activeDay,
  setActiveDay,
  checkedSets,
  toggleSet,
  aiWorkoutEnabled,
  workoutAdaptPayload,
  onOpenSettings,
}) {
  const day = WORKOUTS.find((w) => w.id === activeDay) || WORKOUTS[0]
  const accent = ACCENTS[day.accent] || ACCENTS.emerald
  const dayChecks = checkedSets[day.id] || {}

  const totalSets = day.exercises.reduce((sum, e) => sum + e.sets, 0)
  const doneSets = Object.values(dayChecks).filter(Boolean).length
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0

  return (
    <div className="grid gap-6 animate-fade-in lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {/* Day switcher — horizontal scroll for 6 days */}
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {WORKOUTS.map((w) => {
            const a = ACCENTS[w.accent]
            const active = w.id === day.id
            return (
              <button
                key={w.id}
                onClick={() => setActiveDay(w.id)}
                className={`min-w-[7.5rem] shrink-0 rounded-xl border p-3 text-left transition-all ${
                  active ? `${a.border} ${a.bgSoft} ring-1 ${a.ring}` : 'border-slate-800 bg-slate-800/40 hover:border-slate-700'
                }`}
              >
                <p className={`text-xs font-semibold ${active ? a.text : 'text-slate-400'}`}>{w.day}</p>
                <p className="mt-0.5 text-sm font-medium text-white">{w.focus}</p>
                <p className="text-xs text-slate-500">{w.sub}</p>
              </button>
            )
          })}
        </div>

        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`rounded-xl p-2 ${accent.bgSoft}`}>
                <Dumbbell size={18} className={accent.text} />
              </div>
              <div>
                <h2 className="font-semibold text-white">{day.focus}</h2>
                <p className="text-xs text-slate-500">{day.sub}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-lg font-bold tabular-nums ${accent.text}`}>{pct}%</p>
              <p className="text-xs text-slate-500">
                {doneSets}/{totalSets} sets
              </p>
            </div>
          </div>

          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${accent.grad} transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {day.exercises.map((ex, idx) => (
              <ExerciseRow
                key={idx}
                exercise={ex}
                accent={accent}
                exIndex={idx}
                checked={dayChecks}
                onToggleSet={(key) => toggleSet(day.id, key)}
              />
            ))}
          </div>

          <p className="mt-4 rounded-xl bg-slate-800/40 p-3 text-xs leading-relaxed text-slate-400">
            <span className="font-medium text-slate-300">Tap any exercise</span> to see the demo image, a beginner
            "start here" version, and how to progress. You&apos;re starting from zero — pick the easiest version and
            nail the form before adding difficulty.
          </p>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <div className="space-y-4 lg:sticky lg:top-6">
          <WorkoutTimer />
          <Card className="p-5">
            <h3 className="mb-2 text-sm font-semibold text-white">6-Day Beginner Split</h3>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {WORKOUTS.map((w) => (
                <li key={w.id} className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${ACCENTS[w.accent].bg}`} />
                  <span className="font-medium text-slate-300">{w.day}:</span> {w.focus}
                </li>
              ))}
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                <span className="font-medium text-slate-300">Day 7:</span> Rest (take it!)
              </li>
            </ul>
          </Card>
          <WorkoutAdaptPanel
            aiEnabled={aiWorkoutEnabled}
            payload={workoutAdaptPayload}
            onOpenSettings={onOpenSettings}
          />
        </div>
      </div>
    </div>
  )
}
