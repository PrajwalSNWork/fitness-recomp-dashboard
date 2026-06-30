import { Scale, Ruler, Flame, Target, Activity, Droplet, Plus, Minus, RotateCcw } from 'lucide-react'
import { Card, MacroBar, InfoTip } from '../components.jsx'
import { GLASS_ML, HYDRATION_GOAL_ML } from '../data.js'

function StatCard({ icon: Icon, label, value, unit, accent, tip, foot }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-2 ${accent.bgSoft}`}>
          <Icon size={20} className={accent.text} />
        </div>
        {tip && <InfoTip text={tip} label={`${label} info`} />}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</span>
        {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
      </div>
      <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      {foot && <p className="mt-2 text-xs text-slate-400">{foot}</p>}
    </Card>
  )
}

export default function Dashboard({
  metrics,
  macros,
  consumed,
  water,
  onWater,
  onResetWater,
  ACC,
}) {
  const glasses = Math.round(HYDRATION_GOAL_ML / GLASS_ML)
  const filled = Math.min(glasses, Math.round(water / GLASS_ML))
  const waterPct = Math.min(100, (water / HYDRATION_GOAL_ML) * 100)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Metric summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard
          icon={Scale}
          label="Weight"
          value={metrics.weightKg}
          unit="kg"
          accent={ACC.emerald}
          foot={`${metrics.weightLbs} lbs`}
        />
        <StatCard icon={Ruler} label="Height" value={`6'0"`} unit="" accent={ACC.sky} foot="183 cm" />
        <StatCard
          icon={Activity}
          label="BMI"
          value={metrics.bmi.toFixed(1)}
          accent={ACC.violet}
          foot={metrics.bmiCat.label}
          tip="Body Mass Index is a rough screen only — it ignores muscle vs fat. A skinny-fat recomp can keep BMI flat while body composition improves dramatically."
        />
        <StatCard
          icon={Flame}
          label="TDEE"
          value={metrics.tdee.toLocaleString()}
          unit="kcal"
          accent={ACC.amber}
          foot="Maintenance"
          tip="Total Daily Energy Expenditure — calories burned per day at your selected activity level. Eating at this number maintains weight."
        />
        <StatCard
          icon={Target}
          label="Target"
          value={metrics.target.toLocaleString()}
          unit="kcal"
          accent={ACC.rose}
          foot="Slight deficit (~250)"
          tip="A gentle ~250 kcal deficit strips fat slowly while high protein + lifting preserves and builds muscle — ideal for fixing a skinny-fat build."
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Macro tracker */}
        <Card className="p-5 sm:p-6 lg:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Daily Macro Tracker</h2>
              <p className="text-sm text-slate-500">
                {Math.round(consumed.kcal)} / {metrics.target.toLocaleString()} kcal eaten
              </p>
            </div>
            <div className="rounded-xl bg-slate-800/60 px-3 py-1.5 text-right">
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="font-semibold text-emerald-400 tabular-nums">
                {Math.max(0, metrics.target - Math.round(consumed.kcal)).toLocaleString()} kcal
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <MacroBar
              label="Protein"
              value={consumed.protein}
              goal={macros.proteinG}
              unit="g"
              color="emerald"
              tip="Targeting ~2.1g/kg bodyweight. High protein preserves and builds muscle in a deficit — the single most important macro for recomposition."
            />
            <MacroBar label="Carbs" value={consumed.carbs} goal={macros.carbsG} unit="g" color="sky" tip="Fuels your training intensity and recovery. Time most carbs around your workouts." />
            <MacroBar label="Fats" value={consumed.fat} goal={macros.fatG} unit="g" color="amber" tip="Essential for hormone production. Keep around 0.9g/kg — too low can hurt testosterone and recovery." />
          </div>
          <p className="mt-5 flex items-start gap-1.5 rounded-xl bg-slate-800/40 p-3 text-xs leading-relaxed text-slate-400">
            <InfoTip
              text="Fat loss is systemic, not local. Log what you actually eat in the Nutrition tab and these bars fill automatically."
              label="Macro note"
            />
            Tip: You cannot spot-reduce. Hit your protein and calorie targets daily and fat leaves
            the chest, waist, and chin over time.
          </p>
        </Card>

        {/* Hydration tracker */}
        <Card className="p-5 sm:p-6 lg:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Droplet size={18} className="text-sky-400" /> Hydration
            </h2>
            <button
              onClick={onResetWater}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-300"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-sky-400 tabular-nums">{(water / 1000).toFixed(2)}L</span> of{' '}
            {(HYDRATION_GOAL_ML / 1000).toFixed(1)}L goal
          </p>

          <div className="my-4 grid grid-cols-7 gap-2">
            {Array.from({ length: glasses }).map((_, i) => (
              <button
                key={i}
                onClick={() => onWater((i + 1) * GLASS_ML)}
                aria-label={`Set water to ${i + 1} glasses`}
                className={`group flex aspect-[3/4] items-end justify-center rounded-lg border transition-all ${
                  i < filled
                    ? 'border-sky-500/40 bg-sky-500/20'
                    : 'border-slate-800 bg-slate-800/40 hover:border-sky-500/30'
                }`}
              >
                <Droplet
                  size={18}
                  className={`mb-1.5 transition-colors ${
                    i < filled ? 'fill-sky-400 text-sky-400' : 'text-slate-600 group-hover:text-sky-500/60'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-500"
              style={{ width: `${waterPct}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onWater(water - GLASS_ML)}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/60 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700"
            >
              <Minus size={16} /> Glass
            </button>
            <button
              onClick={() => onWater(water + GLASS_ML)}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition-transform active:scale-95"
            >
              <Plus size={16} /> Glass
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-slate-500">Each glass = {GLASS_ML}ml</p>
        </Card>
      </div>
    </div>
  )
}
