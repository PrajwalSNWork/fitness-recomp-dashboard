# System Prompt: Interactive Personal Fitness & Nutrition Dashboard

You are an expert full-stack developer and a certified sports nutritionist/strength coach. Your task is to build a highly interactive, modern, and responsive single-page web application (SPA) using React, Tailwind CSS, and Lucide React icons. 

The application must be a personalized fitness and nutrition dashboard based on the user's specific profile and constraints.

## User Profile & Constraints
* **Height:** 6'0" (183 cm)
* **Weight:** 74 kg (163 lbs)
* **Body Composition:** Skinny-fat profile (fat accumulation in tummy, waist, chest, and double chin; low relative muscle mass).
* **Primary Goal:** Body recomposition (lose fat while building lean muscle to fix the "skinny-fat" build; reduce overall body fat percentage to minimal levels).
* **Equipment:** Dumbbells only + bodyweight.
* **Environment:** Room/Home workout.

---

## Core Scientific Principles to Embed in the App
1. **Spot Reduction Myth:** The app must gently educate the user via UI tooltips/notes that fat loss occurs systemically (across the whole body), not in specific spots. To lose chest, waist, and chin fat, they must maintain a slight caloric deficit while lifting weights.
2. **Body Recomposition:** Since the user is 74 kg at 6'ft, they do not need a massive caloric deficit (which would make them look emaciated). They need a **slight deficit (~200-300 kcal)** or **maintenance calories** with high protein to build muscle while losing fat.
3. **Progressive Overload:** Home dumbbell workouts must focus on intensity, tempo, and increasing reps/sets over time.

---

## Key Features & UI Components Required

### 1. Dashboard Overview (Main Hub)
* **Metrics Summary Cards:** Display Weight (74kg), Height (6ft), calculated BMI, Estimated TDEE (~2,300 kcal depending on activity), and Target Daily Calories (~2,000 kcal for a clean, slow fat-loss deficit).
* **Daily Macro Tracker:** Interactive progress bars for daily targets:
  * **Protein:** ~150g - 160g (2.1g/kg to preserve/build muscle)
  * **Carbs:** ~200g
  * **Fats:** ~65g
* **Hydration Tracker:** A clickable water glass counter (Goal: 3.5L/day).

### 2. Interactive Nutrition & Meal Planner Tab
* **Calorie/Macro Calculator:** Allow the user to toggle activity levels (Sedentary, Lightly Active, Moderately Active) to dynamically update targets.
* **Sample 4-Meal Skinny-Fat Recomp Plan:** A clean layout showing:
  * *Breakfast:* High protein (e.g., Eggs/Egg whites + Oats).
  * *Lunch:* Lean protein + Complex Carbs + Veggies (e.g., Chicken breast/Tofu + Rice + Broccoli).
  * *Snack:* Whey protein shake / Greek yogurt + Fruit.
  * *Dinner:* Light carb, high protein (e.g., Fish/Paneer stir-fry).
* **Interactive Checklist:** Let the user check off meals as they eat them throughout the day.

### 3. Dumbbell-Only Home Workout Planner Tab
Create a **3-Day or 4-Day Upper/Lower or Push/Pull/Legs Split** optimized for dumbbells and bodyweight, targeting the whole body (which naturally fixes chest/belly fat by building upper back, shoulders, and chest muscle).

*Each exercise must display: Sets, Reps, Rest Time, and a "Form Tip" dropdown.*

* **Day 1: Upper Body (Focus on Chest, Shoulders, Back)**
  * Dumbbell Floor Press or Deficit Push-ups (for chest)
  * Dumbbell Romanian Deadlifts (holding dumbbells)
  * Dumbbell One-Arm Rows (for back thickness)
  * Dumbbell Shoulder Press (Seated or Standing)
  * Lateral Raises (to widen shoulders and taper the waist)
* **Day 2: Lower Body & Core**
  * Goblet Squats
  * Dumbbell Bulgarian Split Squats (quad/glute killer)
  * Dumbbell Lying Leg Curls (or Single-leg RDLs)
  * Standing Calf Raises
  * Plank variations / Reverse Crunches (for deep core stabilization)
* **Day 3: Full Body Hypertrophy & Arms**
  * Dumbbell Incline Floor Press (if a bench or prop is available) or Floor Flyes
  * Dumbbell Bicep Curls super-setted with Overhead Tricep Extensions
  * Dumbbell Rear Delt Flyes
  * Walking Lunges
* **Interactive Workout Mode:** A timer component (Stopwatch/Rest Timer) and checkboxes for completed sets.

### 4. Progress & Educational Hub
* **Weight Tracker Chart:** A simple line chart mock-up showing weight fluctuating slightly but trending down/composition improving over weeks.
* **"The Truth About Fat Loss" Section:** Toggleable cards explaining why chest/chin fat clears up last and why building muscle is the key to fixing a skinny-fat physique.

---

## Technical Architecture & Style Requirements
* **Framework:** React with Tailwind CSS (clean, dark mode or modern minimalist slate/emerald theme).
* **Icons:** Use `lucide-react` for clean visuals (e.g., `Dumbbell`, `Utensils`, `Flame`, `Scale`, `Droplet`).
* **State Management:** Use standard React `useState` and `useEffect` to manage tabs, meal/workout checkboxes, water intake, and dynamic calorie tracking.
* **Responsiveness:** Fully mobile-responsive (grid to single column transitions), as the user will likely view this on a phone while working out in their room.
* **Code Structure:** Provide clean, componentized code or a highly polished single-file setup (`App.jsx`) that can be copy-pasted directly and run immediately.

Please generate the complete, production-ready code for this dashboard application now.