import { useMemo } from 'react'
import { Check, Flame, Zap, Plus, Minus, Apple, Clock, RotateCcw } from 'lucide-react'
import { Card, InfoTip, MacroBar, ACCENTS } from '../components.jsx'
import MealParser from '../components/MealParser.jsx'
import MacroCoach from '../components/MacroCoach.jsx'
import { ACTIVITY_LEVELS, FOODS, FOOD_CATEGORIES, MEAL_GUIDE } from '../data.js'
import { PROFILE } from '../data.js'

function FoodChip({ food, count, onAdd, onRemove }) {
  const active = count > 0
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
        active ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-slate-800 bg-slate-800/30'
      }`}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-lg">
        {food.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-200">{food.name}</p>
        <p className="truncate text-xs text-slate-500">
          {food.serving} · {food.kcal}kcal · {food.p}P
          {food.sub ? ` · ${food.sub}` : ''}
        </p>
      </div>

      {active ? (
        <div className="flex items-center gap-1.5">
          <button
            onClick={onRemove}
            aria-label={`Remove ${food.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 text-slate-400 transition-colors hover:bg-slate-700 active:scale-90"
          >
            <Minus size={14} />
          </button>
          <span className="w-5 text-center text-sm font-semibold tabular-nums text-emerald-400">{count}</span>
          <button
            onClick={onAdd}
            aria-label={`Add ${food.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500 text-white transition-transform active:scale-90"
          >
            <Plus size={14} />
          </button>
        </div>
      ) : (
        <button
          onClick={onAdd}
          aria-label={`Add ${food.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-400 transition-colors hover:border-emerald-500/50 hover:text-emerald-400 active:scale-90"
        >
          <Plus size={16} />
        </button>
      )}
    </div>
  )
}

export default function Nutrition({
  activity,
  setActivity,
  metrics,
  macros,
  consumed,
  foodLog,
  addFood,
  removeFood,
  onResetLog,
  aiEnabled,
  mealParserEnabled,
  macroCoachEnabled,
  aiEntries,
  onApplyAiItems,
  onRemoveAiEntry,
  onOpenSettings,
}) {
  const totalServings = useMemo(() => {
    const tap = Object.values(foodLog).reduce((a, b) => a + b, 0)
    return tap + (aiEntries?.length || 0)
  }, [foodLog, aiEntries])

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Targets + activity calculator */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Flame size={18} className="text-amber-400" /> Your Daily Targets
            </h2>
            <p className="text-sm text-slate-500">
              Hit these numbers however you like — the exact foods can change every day.
            </p>
          </div>
        </div>

        {/* The four numbers that matter */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: 'Calories', v: metrics.target.toLocaleString(), u: 'kcal', c: 'rose', got: Math.round(consumed.kcal) },
            { k: 'Protein', v: macros.proteinG, u: 'g', c: 'emerald', got: Math.round(consumed.protein) },
            { k: 'Carbs', v: macros.carbsG, u: 'g', c: 'sky', got: Math.round(consumed.carbs) },
            { k: 'Fats', v: macros.fatG, u: 'g', c: 'amber', got: Math.round(consumed.fat) },
          ].map((s) => (
            <div key={s.k} className="rounded-xl bg-slate-800/50 p-3 text-center">
              <p className="text-xs text-slate-500">{s.k}</p>
              <p className={`text-xl font-bold tabular-nums ${ACCENTS[s.c].text}`}>
                {s.v}
                <span className="text-xs font-medium text-slate-500">{s.u}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                eaten <span className="text-slate-300">{s.got}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Activity toggle */}
        <p className="mt-5 mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Activity level</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {ACTIVITY_LEVELS.map((lvl) => {
            const active = activity === lvl.id
            return (
              <button
                key={lvl.id}
                onClick={() => setActivity(lvl.id)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-emerald-500/50 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                    : 'border-slate-800 bg-slate-800/40 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${active ? 'text-emerald-400' : 'text-slate-200'}`}>
                    {lvl.label}
                  </span>
                  {active && <Check size={16} className="text-emerald-400" />}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{lvl.sub}</p>
              </button>
            )
          })}
        </div>

        <p className="mt-4 flex items-start gap-1.5 text-xs leading-relaxed text-amber-200/80">
          <Zap size={13} className="mt-0.5 shrink-0 text-amber-400" />
          Your described diet was only ~39g protein. The biggest win is getting protein to{' '}
          <span className="font-semibold">{macros.proteinG}g</span> — add a protein source (eggs, dal, sprouts, chana,
          curd, paneer) to every meal and watch the green bar climb.
        </p>
      </Card>

      {/* AI meal parser */}
      <MealParser
        aiEnabled={aiEnabled && mealParserEnabled}
        aiEntries={aiEntries || []}
        onApplyItems={onApplyAiItems}
        onRemoveAiEntry={onRemoveAiEntry}
      />

      <MacroCoach
        aiEnabled={aiEnabled && macroCoachEnabled}
        consumed={consumed}
        targets={{
          kcal: metrics.target,
          protein: macros.proteinG,
          carbs: macros.carbsG,
          fat: macros.fatG,
        }}
        profile={PROFILE}
        onOpenSettings={onOpenSettings}
      />

      {!aiEnabled && (
        <p className="text-center text-xs text-slate-600">
          <button type="button" onClick={onOpenSettings} className="text-emerald-500/80 hover:text-emerald-400">
            Open Settings
          </button>{' '}
          to enable AI meal logging
        </p>
      )}

      {/* Food log */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Apple size={18} className="text-emerald-400" /> Today&apos;s Food Log
            <InfoTip
              text="Tap + to add a serving of anything you actually ate. Your daily staples (seeds, chia, dates, bananas, coffee) are pre-added automatically. Bars on the Dashboard update live."
              label="Food log info"
            />
          </h2>
          <button
            onClick={onResetLog}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-300"
          >
            <RotateCcw size={12} /> Reset day
          </button>
        </div>

        {/* Running totals strip */}
        <Card className="mb-4 p-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-slate-400">
              {totalServings} item{totalServings === 1 ? '' : 's'} logged
            </span>
            <span className="tabular-nums text-slate-400">
              <span className="font-semibold text-amber-400">{Math.round(consumed.kcal)}</span> / {metrics.target} kcal
            </span>
          </div>
          <div className="space-y-2.5">
            <MacroBar label="Protein" value={consumed.protein} goal={macros.proteinG} unit="g" color="emerald" />
            <MacroBar label="Carbs" value={consumed.carbs} goal={macros.carbsG} unit="g" color="sky" />
            <MacroBar label="Fats" value={consumed.fat} goal={macros.fatG} unit="g" color="amber" />
          </div>
        </Card>

        {/* Food library by category */}
        <div className="space-y-4">
          {FOOD_CATEGORIES.map((cat) => {
            const items = FOODS.filter((f) => f.cat === cat.id)
            const a = ACCENTS[cat.accent]
            return (
              <Card key={cat.id} className="p-4 sm:p-5">
                <h3 className={`mb-3 flex items-center gap-2 text-sm font-semibold ${a.text}`}>
                  <span className={`h-2 w-2 rounded-full ${a.bg}`} />
                  {cat.label}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {items.map((food) => (
                    <FoodChip
                      key={food.id}
                      food={food}
                      count={foodLog[food.id] || 0}
                      onAdd={() => addFood(food.id)}
                      onRemove={() => removeFood(food.id)}
                    />
                  ))}
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* General meal structure guidance (NOT a fixed menu) */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
          <Clock size={18} className="text-sky-400" /> How to Structure Your Day
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          General guidance, not a rigid menu — eat your usual foods, just make sure each slot has the right idea.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {MEAL_GUIDE.map((m) => (
            <Card key={m.id} className="p-4">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white">{m.name}</h3>
                <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-xs text-slate-400">{m.time}</span>
              </div>
              <p className="mt-0.5 text-sm font-medium text-emerald-400/80">{m.target}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{m.note}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
