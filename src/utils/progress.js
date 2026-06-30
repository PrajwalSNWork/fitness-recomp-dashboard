import { WORKOUTS } from '../data.js'

/** Build per-day set completion stats for AI workout adaptation. */
export function buildWorkoutProgress(checkedSets) {
  return WORKOUTS.map((day) => {
    const dayChecks = checkedSets[day.id] || {}
    const totalSets = day.exercises.reduce((sum, ex) => sum + ex.sets, 0)
    const doneSets = Object.values(dayChecks).filter(Boolean).length
    const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0
    return {
      dayId: day.id,
      day: day.day,
      focus: day.focus,
      doneSets,
      totalSets,
      completionPct: pct,
    }
  })
}

/** Format weight log entries for chart (merge with labels). */
export function formatWeightChartData(weightLog, fallback = []) {
  if (weightLog.length === 0) return fallback

  return weightLog.map((entry, i) => ({
    week: entry.label || `E${i + 1}`,
    weight: entry.weight,
    bodyFat: entry.bodyFat ?? null,
    date: entry.date,
  }))
}

/** Average protein from daily snapshots (last 7 days). */
export function avgProteinFromSnapshots(snapshots) {
  const recent = snapshots.slice(-7)
  if (!recent.length) return 0
  return recent.reduce((s, d) => s + (d.protein || 0), 0) / recent.length
}
