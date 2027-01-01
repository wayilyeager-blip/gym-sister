// Gym Sister — Exercise library & workout plans
// All IDs must be unique. Exercises reference category IDs.

export const CATEGORIES = [
  { id: 'legs',       name: 'Legs' },
  { id: 'glutes',     name: 'Glutes' },
  { id: 'abs',        name: 'Abs & Core' },
  { id: 'back',       name: 'Back' },
  { id: 'shoulders',  name: 'Shoulders' },
  { id: 'arms',       name: 'Arms' },
  { id: 'cardio',     name: 'Cardio' },
  { id: 'stretching', name: 'Stretching' },
];

export const EXERCISES = [
  // LEGS
  { id: 'squat',                name: 'Squat',                category: 'legs',     equipment: 'bodyweight', sets: 3, reps: '12-15',            rest: 60,  note: 'Chest up, knees track over toes' },
  { id: 'lunge',                name: 'Lunge',                category: 'legs',     equipment: 'bodyweight', sets: 3, reps: '10 each leg',       rest: 60  },
  { id: 'bulgarian_split_squat',name: 'Bulgarian Split Squat',category: 'legs',     equipment: 'dumbbell',   sets: 3, reps: '8-10 each leg',     rest: 90  },
  { id: 'deadlift',             name: 'Deadlift',             category: 'legs',     equipment: 'barbell',    sets: 4, reps: '6-8',               rest: 120, note: 'Neutral spine, drive through heels' },
  { id: 'leg_press',            name: 'Leg Press',            category: 'legs',     equipment: 'machine',    sets: 3, reps: '10-12',             rest: 90  },
  { id: 'calf_raise',           name: 'Calf Raise',           category: 'legs',     equipment: 'bodyweight', sets: 3, reps: '15-20',             rest: 45  },
  { id: 'sumo_squat',           name: 'Sumo Squat',           category: 'legs',     equipment: 'bodyweight', sets: 3, reps: '12-15',             rest: 60  },

  // GLUTES
  { id: 'glute_bridge',         name: 'Glute Bridge',         category: 'glutes',   equipment: 'bodyweight', sets: 3, reps: '15',                rest: 45,  note: 'Squeeze glutes at top' },
  { id: 'hip_thrust',           name: 'Hip Thrust',           category: 'glutes',   equipment: 'dumbbell',   sets: 3, reps: '10-12',             rest: 60  },
  { id: 'glute_kickback',       name: 'Glute Kickback',       category: 'glutes',   equipment: 'bodyweight', sets: 3, reps: '15 each leg',       rest: 45  },
  { id: 'step_up',              name: 'Step Up',              category: 'glutes',   equipment: 'dumbbell',   sets: 3, reps: '10 each leg',       rest: 60  },
  { id: 'fire_hydrant',         name: 'Fire Hydrant',         category: 'glutes',   equipment: 'bodyweight', sets: 3, reps: '12 each leg',       rest: 45  },

  // ABS
  { id: 'plank',                name: 'Plank',                category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '30-60 sec',         rest: 45,  note: 'Engage core, keep hips level' },
  { id: 'crunch',               name: 'Crunch',               category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '15-20',             rest: 45  },
  { id: 'bicycle_crunch',       name: 'Bicycle Crunch',       category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '20 (10 each side)', rest: 45  },
  { id: 'leg_raise',            name: 'Leg Raise',            category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '12',                rest: 45  },
  { id: 'russian_twist',        name: 'Russian Twist',        category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '20 (10 each side)', rest: 45  },
  { id: 'mountain_climber',     name: 'Mountain Climber',     category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '30 sec',            rest: 45  },
  { id: 'dead_bug',             name: 'Dead Bug',             category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '10 each side',      rest: 45  },
  { id: 'side_plank',           name: 'Side Plank',           category: 'abs',      equipment: 'bodyweight', sets: 3, reps: '30 sec each side',  rest: 45  },

  // BACK
  { id: 'row',                  name: 'Dumbbell Row',          category: 'back',     equipment: 'dumbbell',   sets: 3, reps: '10-12 each side',   rest: 60  },
  { id: 'superman',             name: 'Superman',             category: 'back',     equipment: 'bodyweight', sets: 3, reps: '12-15',             rest: 45  },
  { id: 'pullup',               name: 'Pull-up',              category: 'back',     equipment: 'bodyweight', sets: 3, reps: '5-10',              rest: 90  },
  { id: 'lat_pulldown',         name: 'Lat Pulldown',         category: 'back',     equipment: 'machine',    sets: 3, reps: '10-12',             rest: 60  },
  { id: 'face_pull',            name: 'Face Pull',            category: 'back',     equipment: 'cable',      sets: 3, reps: '12-15',             rest: 45  },

  // SHOULDERS
  { id: 'shoulder_press',       name: 'Shoulder Press',       category: 'shoulders',equipment: 'dumbbell',   sets: 3, reps: '8-12',              rest: 60  },
  { id: 'lateral_raise',        name: 'Lateral Raise',        category: 'shoulders',equipment: 'dumbbell',   sets: 3, reps: '12-15',             rest: 45  },
  { id: 'front_raise',          name: 'Front Raise',          category: 'shoulders',equipment: 'dumbbell',   sets: 3, reps: '12-15',             rest: 45  },
  { id: 'pike_pushup',          name: 'Pike Push-up',         category: 'shoulders',equipment: 'bodyweight', sets: 3, reps: '8-12',              rest: 60  },

  // ARMS
  { id: 'pushup',               name: 'Push-up',              category: 'arms',     equipment: 'bodyweight', sets: 3, reps: '10-15',             rest: 60,  note: 'Body straight, elbows ~45°' },
  { id: 'bicep_curl',           name: 'Bicep Curl',           category: 'arms',     equipment: 'dumbbell',   sets: 3, reps: '10-12',             rest: 45  },
  { id: 'tricep_dip',           name: 'Tricep Dip',           category: 'arms',     equipment: 'bodyweight', sets: 3, reps: '10-12',             rest: 45  },
  { id: 'tricep_extension',     name: 'Tricep Extension',     category: 'arms',     equipment: 'dumbbell',   sets: 3, reps: '10-12',             rest: 45  },
  { id: 'hammer_curl',          name: 'Hammer Curl',          category: 'arms',     equipment: 'dumbbell',   sets: 3, reps: '10-12',             rest: 45  },
  { id: 'diamond_pushup',       name: 'Diamond Push-up',      category: 'arms',     equipment: 'bodyweight', sets: 3, reps: '8-12',              rest: 60  },

  // CARDIO
  { id: 'jumping_jacks',        name: 'Jumping Jacks',        category: 'cardio',   equipment: 'none',       sets: 3, reps: '30 sec',            rest: 30  },
  { id: 'high_knees',           name: 'High Knees',           category: 'cardio',   equipment: 'none',       sets: 3, reps: '30 sec',            rest: 30  },
  { id: 'burpees',              name: 'Burpees',              category: 'cardio',   equipment: 'bodyweight', sets: 3, reps: '10',                rest: 60  },
  { id: 'jump_rope',            name: 'Jump Rope',            category: 'cardio',   equipment: 'none',       sets: 3, reps: '60 sec',            rest: 30  },
  { id: 'jump_squat',           name: 'Jump Squat',           category: 'cardio',   equipment: 'bodyweight', sets: 3, reps: '10-12',             rest: 60  },
  { id: 'brisk_walk',           name: 'Brisk Walk',           category: 'cardio',   equipment: 'none',       sets: 1, reps: '20-30 min',         rest: 0   },
  { id: 'running',              name: 'Running',              category: 'cardio',   equipment: 'none',       sets: 1, reps: '20-30 min',         rest: 0   },

  // STRETCHING
  { id: 'hamstring_stretch',    name: 'Hamstring Stretch',    category: 'stretching',equipment: 'none',      sets: 2, reps: '30 sec each side', rest: 0   },
  { id: 'quad_stretch',         name: 'Quad Stretch',         category: 'stretching',equipment: 'none',      sets: 2, reps: '30 sec each side', rest: 0   },
  { id: 'child_pose',           name: "Child's Pose",         category: 'stretching',equipment: 'none',      sets: 2, reps: '60 sec',            rest: 0   },
  { id: 'cat_cow',              name: 'Cat-Cow',              category: 'stretching',equipment: 'none',      sets: 2, reps: '10 reps',           rest: 0   },
  { id: 'chest_stretch',        name: 'Chest Stretch',        category: 'stretching',equipment: 'none',      sets: 2, reps: '30 sec',            rest: 0   },
];

export const GOALS = [
  { id: 'all',       name: 'All Goals' },
  { id: 'general',   name: 'General Fitness' },
  { id: 'shredding', name: 'Shredding' },
  { id: 'bulking',   name: 'Bulking' },
];

// 7-day plans. day index 1 = Monday ... 7 = Sunday.
export const PLANS = {
  all: {
    name: 'Balanced Mix',
    days: [
      { name: 'Day 1 — Full Body',        rest: false, exercises: ['squat', 'pushup', 'row', 'plank', 'jumping_jacks'] },
      { name: 'Day 2 — Cardio + Stretch', rest: false, exercises: ['brisk_walk', 'hamstring_stretch', 'child_pose'] },
      { name: 'Day 3 — Full Body',        rest: false, exercises: ['lunge', 'shoulder_press', 'glute_bridge', 'crunch', 'high_knees'] },
      { name: 'Day 4 — Rest',             rest: true,  exercises: [] },
      { name: 'Day 5 — Full Body',        rest: false, exercises: ['squat', 'bicep_curl', 'tricep_dip', 'plank', 'burpees'] },
      { name: 'Day 6 — Cardio + Stretch', rest: false, exercises: ['jump_rope', 'mountain_climber', 'quad_stretch', 'chest_stretch'] },
      { name: 'Day 7 — Rest',             rest: true,  exercises: [] },
    ],
  },
  general: {
    name: 'General Fitness',
    days: [
      { name: 'Day 1 — Full Body',        rest: false, exercises: ['squat', 'pushup', 'row', 'plank'] },
      { name: 'Day 2 — Cardio',           rest: false, exercises: ['brisk_walk', 'jumping_jacks'] },
      { name: 'Day 3 — Full Body',        rest: false, exercises: ['lunge', 'shoulder_press', 'glute_bridge', 'crunch'] },
      { name: 'Day 4 — Rest',             rest: true,  exercises: [] },
      { name: 'Day 5 — Full Body',        rest: false, exercises: ['squat', 'row', 'tricep_dip', 'plank', 'hamstring_stretch'] },
      { name: 'Day 6 — Active Recovery',  rest: false, exercises: ['brisk_walk', 'child_pose', 'cat_cow'] },
      { name: 'Day 7 — Rest',             rest: true,  exercises: [] },
    ],
  },
  shredding: {
    name: 'Shredding (Fat Loss)',
    days: [
      { name: 'Day 1 — HIIT Circuit',     rest: false, exercises: ['burpees', 'jump_squat', 'mountain_climber', 'high_knees', 'plank'] },
      { name: 'Day 2 — Strength + Cardio',rest: false, exercises: ['squat', 'pushup', 'row', 'jumping_jacks'] },
      { name: 'Day 3 — Cardio',           rest: false, exercises: ['running', 'hamstring_stretch'] },
      { name: 'Day 4 — HIIT Circuit',     rest: false, exercises: ['jump_rope', 'burpees', 'bicycle_crunch', 'high_knees'] },
      { name: 'Day 5 — Strength',         rest: false, exercises: ['lunge', 'shoulder_press', 'glute_bridge', 'crunch'] },
      { name: 'Day 6 — Cardio + Core',    rest: false, exercises: ['brisk_walk', 'plank', 'side_plank', 'russian_twist'] },
      { name: 'Day 7 — Rest',             rest: true,  exercises: [] },
    ],
  },
  bulking: {
    name: 'Bulking (Muscle Gain)',
    days: [
      { name: 'Day 1 — Legs + Glutes',    rest: false, exercises: ['squat', 'lunge', 'hip_thrust', 'calf_raise'] },
      { name: 'Day 2 — Upper Body',       rest: false, exercises: ['pushup', 'row', 'shoulder_press', 'bicep_curl', 'tricep_extension'] },
      { name: 'Day 3 — Rest',             rest: true,  exercises: [] },
      { name: 'Day 4 — Legs + Glutes',    rest: false, exercises: ['deadlift', 'bulgarian_split_squat', 'glute_bridge', 'step_up'] },
      { name: 'Day 5 — Upper Body',       rest: false, exercises: ['pullup', 'lateral_raise', 'hammer_curl', 'diamond_pushup', 'pike_pushup'] },
      { name: 'Day 6 — Core + Light Cardio', rest: false, exercises: ['plank', 'leg_raise', 'russian_twist', 'brisk_walk'] },
      { name: 'Day 7 — Rest',             rest: true,  exercises: [] },
    ],
  },
};

export function getExercise(id) {
  return EXERCISES.find(e => e.id === id) || null;
}

export function getPlan(goalId) {
  return PLANS[goalId] || PLANS.all;
}

// 1 = Monday, ..., 7 = Sunday
export function getDayOfWeek(date) {
  const d = date ? new Date(date) : new Date();
  const day = d.getDay(); // 0=Sun
  return day === 0 ? 7 : day;
}

// Local date key YYYY-MM-DD (avoids UTC off-by-one issues)
export function dateKey(date) {
  const d = date ? new Date(date) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
