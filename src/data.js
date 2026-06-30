// Central data + nutrition science helpers for the recomp dashboard.

export const PROFILE = {
  heightCm: 183,
  heightLabel: `6'0"`,
  weightKg: 74,
  weightLbs: 163,
  age: 28,
  sex: 'male',
  goal: 'Body Recomposition',
  composition: 'Skinny-fat',
}

// Activity multipliers applied to BMR (Mifflin-St Jeor) to estimate TDEE.
export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', sub: 'Desk job, little exercise', multiplier: 1.2 },
  { id: 'light', label: 'Lightly Active', sub: 'Light workouts 1-3x/week', multiplier: 1.375 },
  { id: 'moderate', label: 'Moderately Active', sub: 'Training 3-5x/week', multiplier: 1.55 },
]

// Mifflin-St Jeor BMR for males.
export function calcBMR({ weightKg, heightCm, age }) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
}

export function calcBMI({ weightKg, heightCm }) {
  const m = heightCm / 100
  return weightKg / (m * m)
}

export function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-sky-400' }
  if (bmi < 25) return { label: 'Normal', color: 'text-emerald-400' }
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-400' }
  return { label: 'Obese', color: 'text-rose-400' }
}

// For a slight recomp deficit we trim ~250 kcal from TDEE (clamped).
export const RECOMP_DEFICIT = 250

// Macro targets are anchored to bodyweight (protein) with a recomp split.
export function calcMacros(targetCalories, weightKg) {
  const proteinG = Math.round(2.1 * weightKg) // ~155g @ 74kg
  const fatG = Math.round(0.9 * weightKg) // ~67g @ 74kg
  const proteinCals = proteinG * 4
  const fatCals = fatG * 9
  const carbsG = Math.max(0, Math.round((targetCalories - proteinCals - fatCals) / 4))
  return { proteinG, carbsG, fatG }
}

export const HYDRATION_GOAL_ML = 3500
export const GLASS_ML = 250 // one tap = one 250ml glass

// ---------------------------------------------------------------------------
// FOOD LOG DATABASE
// Real foods the user actually eats are pre-loaded so tracking matches reality.
// Macros are per the stated "serving" (approximate, rounded). Tap to add/remove
// servings throughout the day; the dashboard bars fill from what was logged.
// ---------------------------------------------------------------------------

export const FOOD_CATEGORIES = [
  { id: 'staples', label: 'My Daily Staples', accent: 'amber' },
  { id: 'protein', label: 'Protein Boosters', accent: 'emerald' },
  { id: 'carbs', label: 'Carbs & Grains', accent: 'sky' },
  { id: 'veg', label: 'Veg & Extras', accent: 'violet' },
]

// emoji is a lightweight visual; serving is the human label for one unit.
export const FOODS = [
  // --- The user's described daily staples (his real diet) ---
  { id: 'mixed_seeds', name: 'Soaked mixed seeds', sub: 'Pumpkin + sunflower + watermelon', emoji: '🌻', cat: 'staples', serving: '1 tbsp each', kcal: 170, p: 8, c: 5, f: 14, defaultDaily: 1 },
  { id: 'chia', name: 'Chia seeds (soaked)', sub: 'Overnight', emoji: '🫘', cat: 'staples', serving: '1 tbsp', kcal: 60, p: 2, c: 5, f: 4, defaultDaily: 1 },
  { id: 'dates', name: 'Seedless dates', emoji: '🌴', cat: 'staples', serving: '1 date', kcal: 47, p: 0, c: 12, f: 0, defaultDaily: 3 },
  { id: 'banana', name: 'Banana (small)', emoji: '🍌', cat: 'staples', serving: '1 small', kcal: 90, p: 1, c: 23, f: 0, defaultDaily: 3 },
  { id: 'black_coffee', name: 'Black coffee', emoji: '☕', cat: 'staples', serving: '1 cup', kcal: 3, p: 0, c: 0, f: 0, defaultDaily: 2 },

  // --- Protein boosters to close the ~115g gap (eggs + veg + occasional non-veg) ---
  { id: 'whole_egg', name: 'Whole egg', emoji: '🥚', cat: 'protein', serving: '1 egg', kcal: 78, p: 6, c: 1, f: 5 },
  { id: 'egg_white', name: 'Egg whites', emoji: '🥚', cat: 'protein', serving: '2 whites', kcal: 34, p: 7, c: 0, f: 0 },
  { id: 'dal', name: 'Dal (cooked)', sub: 'Toor / moong / masoor', emoji: '🥣', cat: 'protein', serving: '1 katori (~150g)', kcal: 150, p: 9, c: 20, f: 3 },
  { id: 'sprouts', name: 'Sprouts (cooked)', sub: 'Moong / matki', emoji: '🌱', cat: 'protein', serving: '1 katori (~100g)', kcal: 120, p: 8, c: 18, f: 1 },
  { id: 'chana', name: 'Chana / chickpeas', emoji: '🫛', cat: 'protein', serving: '1 katori (~150g)', kcal: 180, p: 10, c: 27, f: 3 },
  { id: 'rajma', name: 'Rajma (cooked)', emoji: '🫘', cat: 'protein', serving: '1 katori (~150g)', kcal: 170, p: 10, c: 25, f: 2 },
  { id: 'paneer', name: 'Paneer', emoji: '🧀', cat: 'protein', serving: '50g', kcal: 130, p: 9, c: 2, f: 10 },
  { id: 'tofu', name: 'Tofu', emoji: '⬜', cat: 'protein', serving: '100g', kcal: 120, p: 13, c: 3, f: 7 },
  { id: 'curd', name: 'Curd / dahi', emoji: '🥛', cat: 'protein', serving: '1 katori (~150g)', kcal: 90, p: 6, c: 7, f: 4 },
  { id: 'greek_yogurt', name: 'Greek yogurt', emoji: '🍶', cat: 'protein', serving: '150g', kcal: 90, p: 15, c: 6, f: 0 },
  { id: 'milk', name: 'Milk (toned)', emoji: '🥛', cat: 'protein', serving: '1 glass (250ml)', kcal: 120, p: 8, c: 12, f: 4 },
  { id: 'whey', name: 'Whey / plant protein', emoji: '💪', cat: 'protein', serving: '1 scoop', kcal: 120, p: 24, c: 3, f: 2 },
  { id: 'peanuts', name: 'Peanuts / peanut butter', emoji: '🥜', cat: 'protein', serving: '1 tbsp / 15g', kcal: 95, p: 4, c: 3, f: 8 },
  { id: 'soy_chunks', name: 'Soya chunks (cooked)', emoji: '🟤', cat: 'protein', serving: '30g dry', kcal: 100, p: 15, c: 10, f: 0 },
  { id: 'chicken', name: 'Chicken breast', sub: 'Occasional', emoji: '🍗', cat: 'protein', serving: '100g', kcal: 165, p: 31, c: 0, f: 4 },
  { id: 'fish', name: 'Fish', sub: 'Occasional', emoji: '🐟', cat: 'protein', serving: '100g', kcal: 130, p: 22, c: 0, f: 4 },

  // --- Carbs & grains ---
  { id: 'rice', name: 'Rice (cooked)', emoji: '🍚', cat: 'carbs', serving: '1 cup (~150g)', kcal: 205, p: 4, c: 45, f: 0 },
  { id: 'chapati', name: 'Chapati / roti', emoji: '🫓', cat: 'carbs', serving: '1 medium', kcal: 120, p: 3, c: 22, f: 3 },
  { id: 'oats', name: 'Oats (dry)', emoji: '🥣', cat: 'carbs', serving: '40g', kcal: 150, p: 5, c: 27, f: 3 },
  { id: 'poha', name: 'Poha / upma', emoji: '🍛', cat: 'carbs', serving: '1 plate', kcal: 250, p: 5, c: 45, f: 6 },
  { id: 'sweet_potato', name: 'Sweet potato', emoji: '🍠', cat: 'carbs', serving: '1 medium', kcal: 110, p: 2, c: 26, f: 0 },

  // --- Veg & extras ---
  { id: 'bhaji_veg', name: 'Veg bhaji / sabzi', emoji: '🥗', cat: 'veg', serving: '1 katori', kcal: 130, p: 4, c: 12, f: 7 },
  { id: 'bhaji_sprouts', name: 'Sprouts bhaji', emoji: '🍲', cat: 'veg', serving: '1 katori', kcal: 140, p: 9, c: 16, f: 4 },
  { id: 'salad', name: 'Salad / raw veg', emoji: '🥒', cat: 'veg', serving: '1 bowl', kcal: 40, p: 2, c: 8, f: 0 },
  { id: 'fruit', name: 'Fruit (apple/orange)', emoji: '🍎', cat: 'veg', serving: '1 medium', kcal: 80, p: 1, c: 20, f: 0 },
  { id: 'olive_oil', name: 'Cooking oil / ghee', emoji: '🫒', cat: 'veg', serving: '1 tsp', kcal: 45, p: 0, c: 0, f: 5 },
  { id: 'nuts', name: 'Almonds / walnuts', emoji: '🌰', cat: 'veg', serving: '5-6 pieces', kcal: 70, p: 3, c: 3, f: 6 },
]

// Foods auto-added each new day because the user eats them daily without fail.
export const DEFAULT_DAILY_LOG = FOODS.filter((f) => f.defaultDaily).reduce((acc, f) => {
  acc[f.id] = f.defaultDaily
  return acc
}, {})

// General meal guidance (NOT a rigid menu) — shows the user how to structure a day.
export const MEAL_GUIDE = [
  {
    id: 'morning',
    name: 'Empty Stomach / Pre-Breakfast',
    time: 'On waking',
    target: 'Soaked seeds + chia + dates',
    note: 'Your soaked mix + 3 dates + black coffee. Good fats and fibre to start — already logged by default.',
  },
  {
    id: 'breakfast',
    name: 'Breakfast',
    time: '~8-9 AM',
    target: 'Protein + carb',
    note: 'Add a protein here: 2-3 eggs OR a scoop of whey/milk OR curd. Pair with oats/poha + a banana. This is where most of your missing protein should go.',
  },
  {
    id: 'lunch',
    name: 'Lunch',
    time: '~1 PM',
    target: 'Rice + dal/sprouts + veg',
    note: 'Your rice afternoon is fine — just always pair it with a protein katori (dal, sprouts, chana, rajma) so it is not carbs-only.',
  },
  {
    id: 'snack',
    name: 'Evening Snack',
    time: '~5 PM',
    target: 'Protein top-up',
    note: 'Curd, a handful of chana, peanuts, or a protein shake. Aim to add 15-25g protein here.',
  },
  {
    id: 'dinner',
    name: 'Dinner',
    time: '~8-9 PM',
    target: 'Chapati + bhaji + protein',
    note: 'Chapati + veg/sprouts bhaji. Add paneer/tofu/egg or extra dal so dinner hits 20g+ protein. Keep it lighter on carbs at night.',
  },
]

// ---------------------------------------------------------------------------
// 6-DAY BEGINNER PROGRAM (calisthenics + dumbbell)
// Built for ZERO core strength: every exercise has a beginner "start here"
// regression and a progression target. img is filled in by generated diagrams.
// ---------------------------------------------------------------------------

export const WORKOUTS = [
  {
    id: 'day1',
    day: 'Day 1',
    focus: 'Push',
    sub: 'Chest · Shoulders · Triceps',
    accent: 'emerald',
    exercises: [
      { id: 'incline_pushup', name: 'Incline Push-ups', img: 'incline_pushup', sets: 3, reps: '8-12', rest: '75s', beginner: 'Hands on a table/wall. The higher the surface, the easier. Master this before floor push-ups.', progression: 'Lower the surface over weeks → knee push-ups → full floor push-ups.', tip: 'Body in one straight line, brace your abs, lower with control until chest nears the surface.' },
      { id: 'db_floor_press', name: 'Dumbbell Floor Press', img: 'db_floor_press', sets: 3, reps: '10-12', rest: '75s', beginner: 'Start with very light dumbbells (or water bottles). Floor limits range so it is shoulder-friendly.', progression: 'Add weight or slow the lowering to 3-4 seconds.', tip: 'Lie on the floor, elbows ~45°, pause when triceps touch down, then press up.' },
      { id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', img: 'db_shoulder_press', sets: 3, reps: '8-12', rest: '75s', beginner: 'Sit against a wall for back support. Use light weight first.', progression: 'Stand up (more core), then add weight.', tip: 'Press in a slight arc, stop just short of locking out to keep tension on the delts.' },
      { id: 'lateral_raise', name: 'Lateral Raises', img: 'lateral_raise', sets: 3, reps: '12-15', rest: '45s', beginner: 'Very light — even 1-2kg is plenty. Form over weight.', progression: 'Add a 1-second pause at the top.', tip: 'Lead with the elbows, raise to shoulder height, lower slowly.' },
      { id: 'pike_pushup', name: 'Pike Push-ups (easy)', img: 'pike_pushup', sets: 2, reps: '6-10', rest: '60s', beginner: 'Hips high in an upside-down V, hands on floor, only dip the head slightly. Calisthenics shoulder builder.', progression: 'Elevate feet on a step to increase difficulty.', tip: 'Keep hips high, lower the crown of your head toward the floor, press back up.' },
    ],
  },
  {
    id: 'day2',
    day: 'Day 2',
    focus: 'Pull',
    sub: 'Back · Biceps · Rear Delts',
    accent: 'sky',
    exercises: [
      { id: 'one_arm_row', name: 'One-Arm Dumbbell Row', img: 'one_arm_row', sets: 3, reps: '10-12 / side', rest: '60s', beginner: 'Brace a hand on a chair/bed. Light weight, focus on squeezing the shoulder blade.', progression: 'Increase weight; pause 1s at the top.', tip: 'Drive the elbow toward your hip, do not shrug — pull with the back, not the arm.' },
      { id: 'table_row', name: 'Bodyweight Table Rows', img: 'table_row', sets: 3, reps: '6-10', rest: '75s', beginner: 'Lie under a sturdy table, grab the edge, pull your chest up. The more upright your body, the easier.', progression: 'Lower your body more horizontal; eventually progress toward pull-ups.', tip: 'Keep the body straight, squeeze the back at the top, lower slowly. Great calisthenics back builder.' },
      { id: 'rear_delt_fly', name: 'Rear Delt Flyes', img: 'rear_delt_fly', sets: 3, reps: '15-20', rest: '45s', beginner: 'Hinge at the hips, very light dumbbells. Fixes posture.', progression: 'Add a pause at the top.', tip: 'Raise out to the sides leading with the pinkies, slight elbow bend.' },
      { id: 'bicep_curl', name: 'Dumbbell Bicep Curls', img: 'bicep_curl', sets: 3, reps: '10-12', rest: '60s', beginner: 'Keep elbows pinned to your sides, no swinging.', progression: 'Slow the lowering to 3 seconds.', tip: 'Curl up, squeeze, lower under control. Strict form beats heavy weight.' },
      { id: 'superman', name: 'Supermans', img: 'superman', sets: 3, reps: '12-15', rest: '45s', beginner: 'Lie face down, lift arms and legs a few inches. Strengthens the lower back — key for posture.', progression: 'Hold 2-3 seconds at the top.', tip: 'Squeeze your glutes and lower back, lift gently, do not jerk.' },
    ],
  },
  {
    id: 'day3',
    day: 'Day 3',
    focus: 'Legs',
    sub: 'Quads · Glutes · Hamstrings',
    accent: 'violet',
    exercises: [
      { id: 'bw_squat', name: 'Bodyweight Squats', img: 'bw_squat', sets: 3, reps: '12-15', rest: '60s', beginner: 'Sit back to a chair and stand up if needed. Build the pattern first.', progression: 'Add a goblet hold; pause at the bottom.', tip: 'Chest tall, knees track over toes, sit between your hips, drive through mid-foot.' },
      { id: 'goblet_squat', name: 'Goblet Squats', img: 'goblet_squat', sets: 3, reps: '10-12', rest: '75s', beginner: 'Hold one light dumbbell at your chest.', progression: 'Add weight; slow the descent.', tip: 'Elbows inside the knees at the bottom, stay upright.' },
      { id: 'reverse_lunge', name: 'Reverse Lunges', img: 'reverse_lunge', sets: 3, reps: '8-10 / leg', rest: '60s', beginner: 'Hold a wall for balance, bodyweight only. Easier on the knees than forward lunges.', progression: 'Hold dumbbells; then try walking lunges.', tip: 'Step back, drop the back knee toward the floor, push through the front heel.' },
      { id: 'glute_bridge', name: 'Glute Bridges', img: 'glute_bridge', sets: 3, reps: '15-20', rest: '45s', beginner: 'Lie on your back, drive hips up. Wakes up weak glutes — important for core/posture.', progression: 'Single-leg, or rest a dumbbell on your hips.', tip: 'Squeeze the glutes hard at the top, do not arch the lower back.' },
      { id: 'calf_raise', name: 'Standing Calf Raises', img: 'calf_raise', sets: 3, reps: '15-20', rest: '45s', beginner: 'Bodyweight, hold a wall.', progression: 'Hold dumbbells; pause at the top.', tip: 'Rise onto the balls of the feet, pause 1s, lower slowly for a full stretch.' },
    ],
  },
  {
    id: 'day4',
    day: 'Day 4',
    focus: 'Calisthenics Skills',
    sub: 'Bodyweight Strength · Control',
    accent: 'amber',
    exercises: [
      { id: 'knee_pushup', name: 'Knee Push-ups', img: 'knee_pushup', sets: 3, reps: '8-12', rest: '60s', beginner: 'Knees on the floor. This is the bridge to full push-ups — no shame in starting here.', progression: 'Move hands forward; then full push-ups.', tip: 'Straight line from knees to head, lower with control, elbows ~45°.' },
      { id: 'dead_hang', name: 'Dead Hang', img: 'dead_hang', sets: 3, reps: '15-30s', rest: '60s', beginner: 'Hang from a sturdy bar/door pull-up bar. Builds grip and decompresses the spine — first step to pull-ups.', progression: 'Add scapular pulls (shrug up while hanging).', tip: 'Relax the shoulders, breathe, just hold. Stop if grip fails.' },
      { id: 'incline_row_cali', name: 'Doorway / Towel Rows', img: 'table_row', sets: 3, reps: '8-12', rest: '60s', beginner: 'Loop a towel around a sturdy door handle, lean back, pull in. Adjustable difficulty by foot position.', progression: 'Walk feet forward to get more horizontal.', tip: 'Squeeze the back, keep the body rigid like a plank.' },
      { id: 'wall_sit', name: 'Wall Sit', img: 'wall_sit', sets: 3, reps: '20-40s', rest: '60s', beginner: 'Slide down a wall to a sitting position. Builds quad endurance with zero impact.', progression: 'Increase hold time; add a weight on the lap.', tip: 'Thighs parallel to the floor, back flat against the wall, breathe.' },
      { id: 'step_up', name: 'Step-ups', img: 'step_up', sets: 3, reps: '10 / leg', rest: '45s', beginner: 'Use a low step/stair. Bodyweight first.', progression: 'Raise the step; hold dumbbells.', tip: 'Drive through the top foot, control the way down, full standing at the top.' },
    ],
  },
  {
    id: 'day5',
    day: 'Day 5',
    focus: 'Core Foundation',
    sub: 'Zero → Strong Core',
    accent: 'rose',
    exercises: [
      { id: 'dead_bug', name: 'Dead Bug', img: 'dead_bug', sets: 3, reps: '8-10 / side', rest: '45s', beginner: 'THE safest first core exercise. On your back, opposite arm + leg extend slowly. No back strain.', progression: 'Slow the tempo; extend further.', tip: 'Press your lower back into the floor the whole time — that is the core working.' },
      { id: 'bird_dog', name: 'Bird Dog', img: 'bird_dog', sets: 3, reps: '8-10 / side', rest: '45s', beginner: 'On all fours, extend opposite arm + leg. Builds deep core stability and balance.', progression: 'Add a 2-3 second hold; add a small crunch under the body.', tip: 'Keep hips level, do not rotate, move slow and controlled.' },
      { id: 'knee_plank', name: 'Knee Plank', img: 'knee_plank', sets: 3, reps: '15-30s', rest: '45s', beginner: 'Plank from the knees first. Build to 30s before trying a full plank.', progression: 'Straighten the legs into a full plank.', tip: 'Squeeze glutes and abs, no sagging hips, breathe steadily.' },
      { id: 'reverse_crunch', name: 'Reverse Crunches', img: 'reverse_crunch', sets: 3, reps: '10-12', rest: '45s', beginner: 'Knees bent, roll the pelvis up. Gentler on the neck than normal crunches.', progression: 'Slow the lowering; straighten legs a little.', tip: 'Use the lower abs to curl the hips up, do not swing the legs.' },
      { id: 'side_plank_knee', name: 'Side Plank (knees)', img: 'side_plank_knee', sets: 2, reps: '15-20s / side', rest: '45s', beginner: 'From the knees, prop on a forearm. Builds the obliques that cinch the waist.', progression: 'Straighten the legs for a full side plank.', tip: 'Stack the body in a straight line, lift the hips, hold and breathe.' },
    ],
  },
  {
    id: 'day6',
    day: 'Day 6',
    focus: 'Full Body & Conditioning',
    sub: 'Total Body · Light Cardio',
    accent: 'teal',
    exercises: [
      { id: 'goblet_squat_fb', name: 'Goblet Squats', img: 'goblet_squat', sets: 3, reps: '12-15', rest: '60s', beginner: 'Light dumbbell at the chest.', progression: 'Add weight; pause at the bottom.', tip: 'Full depth if comfortable, stay tall and braced.' },
      { id: 'pushup_choice', name: 'Push-ups (your level)', img: 'knee_pushup', sets: 3, reps: 'max-2', rest: '60s', beginner: 'Pick the hardest version you can do with good form (incline → knee → full). Leave 2 reps in the tank.', progression: 'Reduce incline / move to floor over time.', tip: 'Quality reps only — stop before form breaks down.' },
      { id: 'one_arm_row_fb', name: 'One-Arm Dumbbell Row', img: 'one_arm_row', sets: 3, reps: '12 / side', rest: '60s', beginner: 'Braced on a chair.', progression: 'Add weight.', tip: 'Pull with the back, squeeze at the top.' },
      { id: 'march_in_place', name: 'High Knee March / Step', img: 'step_up', sets: 3, reps: '40-60s', rest: '45s', beginner: 'March in place lifting knees, or step on a stair. Low-impact cardio to burn extra calories.', progression: 'Increase pace; add light jog in place.', tip: 'Drive the knees up, pump the arms, keep a steady breathing rhythm.' },
      { id: 'dead_bug_fb', name: 'Dead Bug (core finisher)', img: 'dead_bug', sets: 2, reps: '10 / side', rest: '45s', beginner: 'Same as Day 5 — reinforce the core pattern.', progression: 'Slow it down.', tip: 'Lower back glued to the floor throughout.' },
    ],
  },
]

// Rest day is implied (e.g. Day 7 off). Beginners: take it.

// Mock weight trend showing a slow downward recomposition trajectory.
export const WEIGHT_HISTORY = [
  { week: 'W1', weight: 74.0, bodyFat: 22.0 },
  { week: 'W2', weight: 73.8, bodyFat: 21.6 },
  { week: 'W3', weight: 73.9, bodyFat: 21.0 },
  { week: 'W4', weight: 73.5, bodyFat: 20.5 },
  { week: 'W5', weight: 73.4, bodyFat: 20.0 },
  { week: 'W6', weight: 73.0, bodyFat: 19.4 },
  { week: 'W7', weight: 73.1, bodyFat: 18.9 },
  { week: 'W8', weight: 72.7, bodyFat: 18.3 },
  { week: 'W9', weight: 72.5, bodyFat: 17.8 },
  { week: 'W10', weight: 72.3, bodyFat: 17.2 },
]

export const EDU_CARDS = [
  {
    id: 'protein',
    title: 'Your #1 Fix: Eat More Protein',
    summary: 'Your described diet is ~39g protein — you need ~155g.',
    body: 'This is the single most important change. Your staples (seeds, dates, bananas, rice, chapati, bhaji) are mostly carbs and fats with very little protein. To fix a skinny-fat build you must build muscle, and that is impossible without protein. Add a protein source to every meal: eggs at breakfast, dal/sprouts/chana with lunch, curd or a shake as a snack, and paneer/tofu/egg with dinner. Use the food log to watch the protein bar climb toward 155g daily.',
  },
  {
    id: 'spot',
    title: 'The Spot-Reduction Myth',
    summary: 'You cannot burn fat from one specific area by training it.',
    body: 'Doing 500 crunches will not melt belly fat, and chest exercises will not "target" chest fat. Fat is mobilized systemically — your body draws from fat stores all over based on genetics and hormones. The lever you actually control is a small, consistent calorie deficit combined with resistance training. Train hard, eat slightly under maintenance with high protein, and the fat comes off everywhere over time.',
  },
  {
    id: 'core',
    title: 'Building Core From Zero',
    summary: 'Start with dead bugs and bird dogs — not sit-ups.',
    body: 'If you have no core strength, jumping into hard planks or crunches risks your lower back. Begin with anti-movement drills: dead bug, bird dog, and knee planks teach your deep core to brace and protect the spine. Master these for 2-3 weeks, then progress to full planks and reverse crunches. A strong braced core also makes every other lift safer and lets you finally hold good posture.',
  },
  {
    id: 'recomp',
    title: 'Muscle Is the Skinny-Fat Cure',
    summary: 'At 74kg / 6ft you do not need to get smaller — you need to get firmer.',
    body: 'A skinny-fat physique is "soft" because there is little muscle underneath. A huge deficit would only make you look emaciated while keeping the soft look. Instead, eat at maintenance or a slight (~250 kcal) deficit, hit 2g+ protein per kg, and lift progressively. Building back, shoulders, and chest fills out your frame so the same scale weight looks dramatically leaner and more athletic.',
  },
  {
    id: 'overload',
    title: 'Progressive Overload at Home',
    summary: 'Calisthenics + dumbbells are enough — if you keep raising the bar.',
    body: 'Muscle grows when you demand more than last time. With bodyweight and limited dumbbells, progress via: harder regressions (incline → knee → full push-up), more reps, more sets, slower negatives (3-4s lowering), shorter rest, and pauses at the hardest point. Log every session and beat it slightly each week — that progression, not the equipment, is what drives change.',
  },
]
