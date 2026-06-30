import { useState, useMemo, useEffect } from 'react'
import { LayoutDashboard, Utensils, Dumbbell, LineChart, Flame, Settings as SettingsIcon } from 'lucide-react'
import { ACCENTS } from './components.jsx'
import Dashboard from './tabs/Dashboard.jsx'
import Nutrition from './tabs/Nutrition.jsx'
import Workout from './tabs/Workout.jsx'
import Progress from './tabs/Progress.jsx'
import Settings from './tabs/Settings.jsx'
import { DEFAULT_AI_SETTINGS } from './services/ai.js'
import { buildWorkoutProgress, avgProteinFromSnapshots } from './utils/progress.js'
import {
  PROFILE,
  ACTIVITY_LEVELS,
  FOODS,
  DEFAULT_DAILY_LOG,
  calcBMR,
  calcBMI,
  bmiCategory,
  calcMacros,
  RECOMP_DEFICIT,
  HYDRATION_GOAL_ML,
} from './data.js'

const FOOD_BY_ID = FOODS.reduce((acc, f) => {
  acc[f.id] = f
  return acc
}, {})

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function emptyFoodState() {
  return { date: todayKey(), log: { ...DEFAULT_DAILY_LOG }, aiEntries: [] }
}

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'nutrition', label: 'Nutrition', icon: Utensils },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: LineChart },
]

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw !== null ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [showSettings, setShowSettings] = useState(false)
  const [activity, setActivity] = usePersisted('rc_activity', 'light')
  const [water, setWaterRaw] = usePersisted('rc_water', 1000)
  const [activeDay, setActiveDay] = usePersisted('rc_day', 'day1')
  const [checkedSets, setCheckedSets] = usePersisted('rc_sets', {})
  const [aiSettings, setAiSettings] = usePersisted('rc_ai_settings', DEFAULT_AI_SETTINGS)
  const [weightLog, setWeightLog] = usePersisted('rc_weight_log', [])
  const [dailySnapshots, setDailySnapshots] = usePersisted('rc_daily_snapshots', [])

  const ai = { ...DEFAULT_AI_SETTINGS, ...aiSettings }

  const [foodState, setFoodState] = usePersisted('rc_foodlog', emptyFoodState())

  useEffect(() => {
    if (foodState.date !== todayKey()) {
      setFoodState(emptyFoodState())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const foodLog = foodState.log || {}
  const aiEntries = foodState.aiEntries || []

  const metrics = useMemo(() => {
    const bmr = calcBMR(PROFILE)
    const lvl = ACTIVITY_LEVELS.find((l) => l.id === activity) || ACTIVITY_LEVELS[1]
    const tdee = Math.round(bmr * lvl.multiplier)
    const target = tdee - RECOMP_DEFICIT
    const bmi = calcBMI(PROFILE)
    return {
      bmr,
      tdee,
      target,
      bmi,
      bmiCat: bmiCategory(bmi),
      weightKg: PROFILE.weightKg,
      weightLbs: PROFILE.weightLbs,
    }
  }, [activity])

  const macros = useMemo(() => calcMacros(metrics.target, PROFILE.weightKg), [metrics.target])

  const consumed = useMemo(() => {
    const acc = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

    Object.entries(foodLog).forEach(([id, count]) => {
      const f = FOOD_BY_ID[id]
      if (f && count > 0) {
        acc.kcal += f.kcal * count
        acc.protein += f.p * count
        acc.carbs += f.c * count
        acc.fat += f.f * count
      }
    })

    aiEntries.forEach((e) => {
      acc.kcal += e.kcal || 0
      acc.protein += e.protein || 0
      acc.carbs += e.carbs || 0
      acc.fat += e.fat || 0
    })

    return acc
  }, [foodLog, aiEntries])

  useEffect(() => {
    const progress = buildWorkoutProgress(checkedSets)
    const workoutSetsDone = progress.reduce((s, d) => s + d.doneSets, 0)
    const workoutSetsTotal = progress.reduce((s, d) => s + d.totalSets, 0)
    const key = todayKey()

    setDailySnapshots((prev) => {
      const entry = {
        date: key,
        protein: Math.round(consumed.protein),
        kcal: Math.round(consumed.kcal),
        workoutSetsDone,
        workoutSetsTotal,
      }
      const idx = prev.findIndex((s) => s.date === key)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = entry
        return next
      }
      return [...prev, entry].slice(-30)
    })
  }, [consumed, checkedSets, setDailySnapshots])

  const weeklyPayload = useMemo(() => {
    const progress = buildWorkoutProgress(checkedSets)
    const avgCompletion = progress.length
      ? Math.round(progress.reduce((s, d) => s + d.completionPct, 0) / progress.length)
      : 0
    return {
      weightLog,
      avgProtein: avgProteinFromSnapshots(dailySnapshots),
      proteinTarget: macros.proteinG,
      daysTracked: dailySnapshots.filter((d) => d.protein > 0 || d.kcal > 0).length,
      workoutStats: { avgCompletionPct: avgCompletion, perDay: progress },
    }
  }, [weightLog, dailySnapshots, macros.proteinG, checkedSets])

  const workoutAdaptPayload = useMemo(
    () => ({
      workoutProgress: buildWorkoutProgress(checkedSets),
      experience: 'beginner',
      activeDay,
    }),
    [checkedSets, activeDay],
  )

  const addWeight = (weight, bodyFat) => {
    const d = new Date()
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    setWeightLog((prev) => [...prev, { date: todayKey(), weight, bodyFat, label }])
  }

  const setWater = (ml) => setWaterRaw(Math.max(0, Math.min(HYDRATION_GOAL_ML + 1000, ml)))

  const addFood = (id) =>
    setFoodState((s) => ({ ...s, log: { ...s.log, [id]: (s.log[id] || 0) + 1 } }))

  const removeFood = (id) =>
    setFoodState((s) => {
      const next = { ...s.log, [id]: Math.max(0, (s.log[id] || 0) - 1) }
      if (next[id] === 0) delete next[id]
      return { ...s, log: next }
    })

  const resetLog = () => setFoodState(emptyFoodState())

  /** Apply AI-parsed items: catalog matches → food log; others → aiEntries */
  const applyAiItems = (items) => {
    setFoodState((s) => {
      const log = { ...s.log }
      const entries = [...(s.aiEntries || [])]

      items.forEach((item) => {
        if (item.foodId && FOOD_BY_ID[item.foodId]) {
          const add = Math.max(1, Math.round(item.servings))
          log[item.foodId] = (log[item.foodId] || 0) + add
        } else {
          entries.push({
            id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: item.name,
            kcal: item.kcal,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
          })
        }
      })

      return { ...s, log, aiEntries: entries }
    })
  }

  const removeAiEntry = (id) =>
    setFoodState((s) => ({
      ...s,
      aiEntries: (s.aiEntries || []).filter((e) => e.id !== id),
    }))

  const toggleSet = (dayId, key) =>
    setCheckedSets((prev) => ({
      ...prev,
      [dayId]: { ...(prev[dayId] || {}), [key]: !(prev[dayId] || {})[key] },
    }))

  const openTab = (id) => {
    setShowSettings(false)
    setTab(id)
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-24 text-slate-200 lg:pb-0">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute top-1/3 -left-32 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
              <Flame size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Recomp<span className="text-emerald-400">.</span>
              </h1>
              <p className="text-xs text-slate-500">Skinny-fat → lean &amp; athletic</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 sm:flex">
              <span className="text-xs text-slate-500">Goal</span>
              <span className="text-sm font-medium text-emerald-400">{PROFILE.goal}</span>
            </div>
            <button
              onClick={() => setShowSettings((v) => !v)}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                showSettings
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
              }`}
              aria-label="Settings"
            >
              <SettingsIcon size={18} />
            </button>
          </div>
        </header>

        {showSettings ? (
          <main>
            <Settings
              settings={ai}
              setSettings={setAiSettings}
              onBack={() => setShowSettings(false)}
            />
          </main>
        ) : (
          <>
            <nav className="mb-6 hidden gap-1 rounded-2xl border border-slate-800 bg-slate-900/60 p-1.5 sm:flex">
              {TABS.map((t) => {
                const Icon = t.icon
                const active = tab === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => openTab(t.id)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <Icon size={17} /> {t.label}
                  </button>
                )
              })}
            </nav>

            <main>
              {tab === 'dashboard' && (
                <Dashboard
                  metrics={metrics}
                  macros={macros}
                  consumed={consumed}
                  water={water}
                  onWater={setWater}
                  onResetWater={() => setWater(0)}
                  ACC={ACCENTS}
                />
              )}
              {tab === 'nutrition' && (
                <Nutrition
                  activity={activity}
                  setActivity={setActivity}
                  metrics={metrics}
                  macros={macros}
                  consumed={consumed}
                  foodLog={foodLog}
                  addFood={addFood}
                  removeFood={removeFood}
                  onResetLog={resetLog}
                  aiEnabled={ai.aiEnabled}
                  mealParserEnabled={ai.mealParserEnabled}
                  macroCoachEnabled={ai.macroCoachEnabled}
                  aiEntries={aiEntries}
                  onApplyAiItems={applyAiItems}
                  onRemoveAiEntry={removeAiEntry}
                  onOpenSettings={() => setShowSettings(true)}
                />
              )}
              {tab === 'workout' && (
                <Workout
                  activeDay={activeDay}
                  setActiveDay={setActiveDay}
                  checkedSets={checkedSets}
                  toggleSet={toggleSet}
                  aiWorkoutEnabled={ai.aiEnabled && ai.workoutAdaptEnabled}
                  workoutAdaptPayload={workoutAdaptPayload}
                  onOpenSettings={() => setShowSettings(true)}
                />
              )}
              {tab === 'progress' && (
                <Progress
                  weightLog={weightLog}
                  onAddWeight={addWeight}
                  aiCoachEnabled={ai.aiEnabled && ai.coachChatEnabled}
                  aiWeeklyEnabled={ai.aiEnabled && ai.weeklySummaryEnabled}
                  weeklyPayload={weeklyPayload}
                  onOpenSettings={() => setShowSettings(true)}
                />
              )}
            </main>

            <footer className="mt-10 hidden text-center text-xs text-slate-600 sm:block">
              Built for body recomposition · Dumbbells + bodyweight · Not medical advice
            </footer>
          </>
        )}
      </div>

      {!showSettings && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-950/90 backdrop-blur-lg sm:hidden">
          <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => openTab(t.id)}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors ${
                    active ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  <Icon size={20} className={active ? 'scale-110 transition-transform' : ''} />
                  {t.label}
                </button>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}
