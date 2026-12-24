// Plan data. Edit this file to change the plan; app.js holds no plan numbers.
// Keep the quotes and commas intact. All calories, protein and prices are estimates.
window.PLAN = {
"startDate": "2026-12-22",
"endDate": "2027-02-21",
"trip": { "start": "2027-02-22", "end": "2027-02-26", "label": "Australia" },
"startWeightKg": 84,
"goalWeightKg": 75,
"targets": { "kcal": 1800, "minKcal": 1650, "proteinMin": 135, "proteinMax": 150, "steps": 8000, "waterMinL": 2.5, "waterMaxL": 3, "sleepH": 7 },
"holidays": ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"],
"wheyPerWeek": 3,
"glassMl": 250,
"bottleMl": 500,
"weeklyBudgetPhp": 1500,
"smallestIncreaseKg": 2.5,
"chestPressName": "Machine chest press, narrow grip",
"overheadAddOn": { "name": "Light machine shoulder press", "sets": 2, "reps": "15", "restMin": 1.5, "cue": "Light and pain-free" },
"shopping": [
  { "name": "Chicken breast, raw", "amount": "2.2 kg", "lo": 365, "hi": 475 },
  { "name": "Eggs", "amount": "1 tray (30)", "lo": 220, "hi": 250 },
  { "name": "Vegetables", "amount": "2.1 kg", "lo": 135, "hi": 250 },
  { "name": "Tilapia, whole", "amount": "700 g", "lo": 90, "hi": 125 },
  { "name": "Rice, raw", "amount": "1.5 kg", "lo": 55, "hi": 85 },
  { "name": "Bananas (lakatan)", "amount": "7 pieces", "lo": 50, "hi": 70 },
  { "name": "Sardines", "amount": "2 cans", "lo": 45, "hi": 60 },
  { "name": "Cooking oil", "amount": "About 70 ml", "lo": 10, "hi": 10 }
],
"expectedWeightKg": [
 {
  "weekStart": "2026-12-22",
  "weekEnd": "2026-12-27",
  "kg": 83.5
 },
 {
  "weekStart": "2026-12-28",
  "weekEnd": "2027-01-03",
  "kg": 83.0
 },
 {
  "weekStart": "2027-01-04",
  "weekEnd": "2027-01-10",
  "kg": 82.3
 },
 {
  "weekStart": "2027-01-11",
  "weekEnd": "2027-01-17",
  "kg": 81.6
 },
 {
  "weekStart": "2027-01-18",
  "weekEnd": "2027-01-24",
  "kg": 80.9
 },
 {
  "weekStart": "2027-01-25",
  "weekEnd": "2027-01-31",
  "kg": 80.2
 },
 {
  "weekStart": "2027-02-01",
  "weekEnd": "2027-02-07",
  "kg": 79.4
 },
 {
  "weekStart": "2027-02-08",
  "weekEnd": "2027-02-14",
  "kg": 78.7
 },
 {
  "weekStart": "2027-02-15",
  "weekEnd": "2027-02-21",
  "kg": 78.0
 }
],
"schedule": [
 {
  "date": "2026-12-22",
  "session": "upper"
 },
 {
  "date": "2026-12-23",
  "session": "lower"
 },
 {
  "date": "2026-12-26",
  "session": "upper",
  "note": "Can move to Sunday"
 },
 {
  "date": "2026-12-28",
  "session": "lower"
 },
 {
  "date": "2026-12-30",
  "session": "upper"
 },
 {
  "date": "2027-01-02",
  "session": "lower"
 },
 {
  "date": "2027-01-04",
  "session": "upper"
 },
 {
  "date": "2027-01-06",
  "session": "lower"
 },
 {
  "date": "2027-01-08",
  "session": "upper"
 },
 {
  "date": "2027-01-11",
  "session": "lower"
 },
 {
  "date": "2027-01-13",
  "session": "upper"
 },
 {
  "date": "2027-01-15",
  "session": "lower"
 },
 {
  "date": "2027-01-18",
  "session": "upper"
 },
 {
  "date": "2027-01-20",
  "session": "lower"
 },
 {
  "date": "2027-01-22",
  "session": "upper"
 },
 {
  "date": "2027-01-25",
  "session": "lower"
 },
 {
  "date": "2027-01-27",
  "session": "upper"
 },
 {
  "date": "2027-01-29",
  "session": "lower"
 },
 {
  "date": "2027-02-01",
  "session": "upper"
 },
 {
  "date": "2027-02-03",
  "session": "lower"
 },
 {
  "date": "2027-02-05",
  "session": "upper"
 },
 {
  "date": "2027-02-08",
  "session": "lower"
 },
 {
  "date": "2027-02-10",
  "session": "upper"
 },
 {
  "date": "2027-02-12",
  "session": "lower"
 },
 {
  "date": "2027-02-15",
  "session": "upper",
  "halfSets": true
 },
 {
  "date": "2027-02-17",
  "session": "lower",
  "halfSets": true
 }
],
"activeRest": "Walk 30-45 minutes or stretch",
"warmUp": "5 minutes of easy cardio, then 1-2 light sets of the first exercise",
"workouts": {
 "safe": {
  "upper": [
   {
    "name": "Band or cable external rotation",
    "sets": 1,
    "reps": "15",
    "restMin": 1,
    "cue": "Very light, elbow at your side"
   },
   {
    "name": "Machine chest press, narrow grip",
    "sets": 2,
    "reps": "15",
    "restMin": 1.5,
    "cue": "Light, stop before your elbows go behind your body"
   },
   {
    "name": "Seated cable row, close grip",
    "sets": 2,
    "reps": "15",
    "restMin": 1.5,
    "cue": "Elbows near your sides"
   },
   {
    "name": "Front pulldown, medium palm-up grip",
    "sets": 2,
    "reps": "15",
    "restMin": 1.5,
    "cue": "Pull to the upper chest"
   },
   {
    "name": "Chest-supported rear lateral raise",
    "sets": 2,
    "reps": "15",
    "restMin": 1,
    "cue": "Very light, stop below shoulder height"
   },
   {
    "name": "Rope triceps push-down",
    "sets": 2,
    "reps": "15",
    "restMin": 1,
    "cue": "Elbows at your sides"
   },
   {
    "name": "Cable curl",
    "sets": 2,
    "reps": "15",
    "restMin": 1,
    "cue": "Elbows at your sides"
   }
  ],
  "lower": [
   {
    "name": "Leg extension",
    "sets": 2,
    "reps": "15",
    "restMin": 1.5,
    "cue": "Light and slow"
   },
   {
    "name": "Seated leg curl",
    "sets": 2,
    "reps": "15",
    "restMin": 1.5,
    "cue": "Light and slow"
   },
   {
    "name": "Leg press",
    "sets": 2,
    "reps": "15",
    "restMin": 1.5,
    "cue": "Light, short pain-free range"
   },
   {
    "name": "Seated calf raise",
    "sets": 2,
    "reps": "15",
    "restMin": 1,
    "cue": "Light"
   },
   {
    "name": "Bodyweight glute bridge",
    "sets": 2,
    "reps": "12",
    "restMin": 1,
    "cue": "Skip if your pelvis hurts"
   },
   {
    "name": "Lying heel taps",
    "sets": 2,
    "reps": "8 per side",
    "restMin": 1,
    "cue": "Knees bent, lower one foot at a time, skip if your pelvis hurts"
   }
  ]
 },
 "split1": {
  "upper": [
   {
    "name": "Smith machine incline bench press",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Pec deck fly",
    "sets": 2,
    "reps": "8-12",
    "restMin": 2,
    "askPT": true
   },
   {
    "name": "Seated dumbbell shoulder press",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3,
    "needsOverheadClearance": true
   },
   {
    "name": "Dumbbell side lateral raise",
    "sets": 3,
    "reps": "8-12",
    "restMin": 2,
    "askPT": true
   },
   {
    "name": "Cable rope triceps push-down",
    "sets": 2,
    "reps": "8-12",
    "restMin": 2
   },
   {
    "name": "Wide-grip lat pull-down",
    "sets": 3,
    "reps": "8-10",
    "restMin": 3,
    "askPT": true
   },
   {
    "name": "Seated cable row",
    "sets": 3,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Incline bench dumbbell curl",
    "sets": 2,
    "reps": "8-12",
    "restMin": 2
   }
  ],
  "lower": [
   {
    "name": "Leg press",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Leg extension",
    "sets": 1,
    "reps": "8-12",
    "restMin": 2
   },
   {
    "name": "Seated leg curl",
    "sets": 2,
    "reps": "8-10",
    "restMin": 2
   },
   {
    "name": "Dumbbell Romanian deadlift",
    "sets": 2,
    "reps": "8-12",
    "restMin": 3
   },
   {
    "name": "Hip thrust",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Barbell calf raise",
    "sets": 2,
    "reps": "12-15",
    "restMin": 2
   },
   {
    "name": "Weighted ab crunch",
    "sets": 2,
    "reps": "15-20",
    "restMin": 1
   },
   {
    "name": "Reverse crunch",
    "sets": 2,
    "reps": "15-20",
    "restMin": 1
   }
  ]
 },
 "split2": {
  "upper": [
   {
    "name": "Dumbbell incline bench press",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Pec deck fly",
    "sets": 3,
    "reps": "8-12",
    "restMin": 2,
    "askPT": true
   },
   {
    "name": "Smith machine shoulder press",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3,
    "needsOverheadClearance": true
   },
   {
    "name": "Cable lateral raise",
    "sets": 3,
    "reps": "8-12",
    "restMin": 2,
    "askPT": true
   },
   {
    "name": "Cable overhead triceps extension",
    "sets": 1,
    "reps": "8-12",
    "restMin": 2,
    "askPT": true
   },
   {
    "name": "Wide-grip lat pull-down",
    "sets": 3,
    "reps": "8-10",
    "restMin": 3,
    "askPT": true
   },
   {
    "name": "One-arm dumbbell row",
    "sets": 3,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Cable face pull",
    "sets": 1,
    "reps": "8-12",
    "restMin": 2
   },
   {
    "name": "Incline bench dumbbell curl",
    "sets": 1,
    "reps": "8-12",
    "restMin": 2
   }
  ],
  "lower": [
   {
    "name": "Smith machine squat",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Leg extension",
    "sets": 2,
    "reps": "8-12",
    "restMin": 2
   },
   {
    "name": "Seated leg curl",
    "sets": 2,
    "reps": "8-12",
    "restMin": 2
   },
   {
    "name": "Barbell Romanian deadlift",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Barbell hip thrust",
    "sets": 2,
    "reps": "8-10",
    "restMin": 3
   },
   {
    "name": "Dumbbell calf raise",
    "sets": 2,
    "reps": "12-15",
    "restMin": 2
   },
   {
    "name": "Weighted ab crunch",
    "sets": 2,
    "reps": "15-20",
    "restMin": 1
   },
   {
    "name": "Reverse crunch",
    "sets": 2,
    "reps": "15-20",
    "restMin": 1
   },
   {
    "name": "Heel touches",
    "sets": 2,
    "reps": "15-20",
    "restMin": 1
   }
  ]
 }
},
"menus": {
 "A": [
  {
   "meal": "Breakfast",
   "items": "3 eggs, 150 g rice, 1 banana",
   "easy": "3 eggs, 1 cup rice, 1 banana",
   "kcal": 510,
   "proteinG": 23
  },
  {
   "meal": "Lunch",
   "items": "150 g chicken breast, 200 g rice, vegetables",
   "easy": "1½ palms chicken, 1¼ cups rice, 1 cup vegetables",
   "kcal": 590,
   "proteinG": 55
  },
  {
   "meal": "Snack",
   "items": "1 scoop whey in water",
   "easy": "1 scoop whey in water",
   "kcal": 120,
   "proteinG": 24
  },
  {
   "meal": "Dinner",
   "items": "120 g chicken breast, 200 g rice, vegetables",
   "easy": "1 palm chicken, 1¼ cups rice, 1 cup vegetables",
   "kcal": 545,
   "proteinG": 46
  }
 ],
 "B": [
  {
   "meal": "Breakfast",
   "items": "3 eggs, 150 g rice",
   "easy": "3 eggs, 1 cup rice",
   "kcal": 405,
   "proteinG": 22
  },
  {
   "meal": "Lunch",
   "items": "150 g tilapia, 200 g rice, vegetables",
   "easy": "1½ palms tilapia, 1¼ cups rice, 1 cup vegetables",
   "kcal": 535,
   "proteinG": 47
  },
  {
   "meal": "Snack",
   "items": "2 boiled eggs, 1 banana",
   "easy": "2 boiled eggs, 1 banana",
   "kcal": 245,
   "proteinG": 13
  },
  {
   "meal": "Dinner",
   "items": "150 g chicken breast, 200 g rice, vegetables",
   "easy": "1½ palms chicken, 1¼ cups rice, 1 cup vegetables",
   "kcal": 590,
   "proteinG": 55
  }
 ],
 "C": [
  {
   "meal": "Breakfast",
   "items": "1 can sardines, 1 egg, 150 g rice",
   "easy": "1 can sardines, 1 egg, 1 cup rice",
   "kcal": 465,
   "proteinG": 29
  },
  {
   "meal": "Lunch",
   "items": "150 g chicken breast, 200 g rice, vegetables",
   "easy": "1½ palms chicken, 1¼ cups rice, 1 cup vegetables",
   "kcal": 590,
   "proteinG": 55
  },
  {
   "meal": "Snack",
   "items": "2 boiled eggs, 1 banana",
   "easy": "2 boiled eggs, 1 banana",
   "kcal": 245,
   "proteinG": 13
  },
  {
   "meal": "Dinner",
   "items": "120 g chicken breast, 150 g rice, vegetables",
   "easy": "1 palm chicken, 1 cup rice, 1 cup vegetables",
   "kcal": 480,
   "proteinG": 44
  }
 ]
},
"quickFoods": [
 {
  "name": "Egg",
  "unit": "1 piece",
  "kcal": 70,
  "proteinG": 6
 },
 {"name": "Rice", "unit": "1 cup", "kcal": 208, "proteinG": 4.3},
 {"name": "Chicken breast", "unit": "1 palm", "kcal": 165, "proteinG": 31},
 {"name": "Tilapia", "unit": "1 palm", "kcal": 128, "proteinG": 26},
 {
  "name": "Tuna in water",
  "unit": "1 can",
  "kcal": 120,
  "proteinG": 25
 },
 {
  "name": "Sardines",
  "unit": "1 can",
  "kcal": 200,
  "proteinG": 19
 },
 {
  "name": "Banana",
  "unit": "1 piece",
  "kcal": 105,
  "proteinG": 1.3
 },
 {"name": "Vegetables, plain", "unit": "1 cup", "kcal": 45, "proteinG": 3},
 {
  "name": "Cooking oil",
  "unit": "1 tsp",
  "kcal": 40,
  "proteinG": 0
 },
 {
  "name": "Whey in water",
  "unit": "1 scoop",
  "kcal": 120,
  "proteinG": 24
 }
],
"starbucksTall": [
 {
  "name": "Salted Caramel Cold Brew",
  "kcal": 78,
  "default": true
 },
 {
  "name": "Iced Shaken Hibiscus Tea with Pomegranate Pearls",
  "kcal": 77
 },
 {
  "name": "Vanilla Sweet Cream Cold Brew",
  "kcal": 91
 },
 {
  "name": "Coffee Frappuccino",
  "kcal": 162
 },
 {
  "name": "Iced Caramel Macchiato",
  "kcal": 200
 },
 {
  "name": "Iced White Chocolate Mocha",
  "kcal": 361
 }
],
"drinkAddOns": [
 {
  "name": "Regular syrup, 1 pump",
  "kcal": 20
 },
 {
  "name": "Splenda, 1 packet",
  "kcal": 3
 },
 {
  "name": "Sugar-free syrup, 1 pump",
  "kcal": 0
 }
]
};
