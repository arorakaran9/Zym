/* Zym plan data: 16-Week Progressive Physique Tracker (kg). Edit this file on GitHub to change your program.
 *
 * Exercise fields:
 *   n    name (history is linked by name, so the same lift on two days shares history)
 *   s    planned sets            dl  sets in the Week 8 deload (the "Keep" sets)
 *   r    rep range, e.g. "6–10" or "10–12/side"
 *   rest rest text shown on the card; the timer uses the upper number
 *   note coaching note
 *   inc  kg to add when every set hits the top of the rep range (0 = add reps only)
 *   cue  id of the matching entry in MOVEMENT (Exercise Technique Cues & Reference Guide)
 *   ss   superset tag shown as a badge, e.g. "A1"
 *   block heading shown above this exercise (optional)
 *   m    what you log (default "wr" = kg × reps):
 *          "reps" reps only · "sec" seconds held · "time" m:ss (lower is better)
 *          "kg" weight only · "zone2" minutes + avg heart rate · "check" just tick
 *   norest true hides the rest timer
 *
 * Day fields: weekday, focus, warm ("lower" | "upper" | "cardio"), info (note under the title).
 */
const PROGRAM = {
  title: "16-Week Progressive Physique Tracker",
  weeks: 16,
  deloadWeek: 8,
  phase(w) {
    if (w <= 7) return { name: "Accumulation", food: "Fat loss / deficit" };
    if (w === 8) return { name: "Deload & diet break", food: "Maintenance calories" };
    if (w <= 16) return { name: "Progression", food: "Fat loss / deficit" };
    return { name: "Programme complete", food: "" };
  },
  deloadNote: "Week 8: same working weights as Week 7, 40% fewer sets, maintenance calories."
};

const PLAN = [
  { id: "mon", name: "Day 1", weekday: "Monday", focus: "Back width + chest", warm: "upper", ex: [
    { n: "Pull-ups (shoulder-width overhand / neutral)", cue: "pull-up-shoulder-width-overhand", s: 3, dl: 2, r: "6–10", rest: "2–3 min", note: "Bodyweight = 0 kg; log any added weight. Shoulder blades down first, chest to the bar.", inc: 2.5 },
    { n: "Neutral-grip lat pulldown", cue: "neutral-grip-lat-pulldown", s: 3, dl: 2, r: "8–12", rest: "2 min", note: "Drive elbows to ribs, full stretch at the top.", inc: 2.5 },
    { n: "Single-arm cable lat pulldown", cue: "single-arm-cable-lat-pulldown", s: 2, dl: 1, r: "10–12/side", rest: "60–90 sec", note: "Log the weight for one side.", inc: 2.5 },
    { n: "Straight-arm cable pulldown", cue: "straight-arm-cable-pulldown", s: 2, dl: 1, r: "12–15", rest: "60–90 sec", note: "Slight lean, arms nearly straight, ribs down.", inc: 2.5 },
    { n: "Incline dumbbell press", cue: "incline-dumbbell-press", s: 3, dl: 2, r: "6–10", rest: "2–3 min", note: "Shoulder blades pinned, feet planted. Log one dumbbell.", inc: 2 },
    { n: "Low-to-high cable fly", cue: "low-to-high-cable-fly", s: 2, dl: 1, r: "12–15", rest: "60–90 sec", note: "Hands up and in, squeeze for 1 second.", inc: 2.5 },
    { n: "Single-arm cable lateral raise", cue: "cable-lateral-raise", s: 3, dl: 2, r: "12–20/side", rest: "60–90 sec", note: "Lead with the elbow, no shrug.", inc: 2.5 },
    { n: "Cable or EZ-bar curl", cue: "cable-ez-bar-curl", s: 2, dl: 1, r: "10–12", rest: "60–90s (pair)", note: "Superset with rope pushdown. Elbows pinned.", inc: 2.5, ss: "A1", block: "Superset A · do A1 then A2, rest after the pair" },
    { n: "Rope triceps pushdown", cue: "rope-triceps-pushdown", s: 2, dl: 1, r: "10–15", rest: "60–90s (pair)", note: "Elbows pinned, full lockout.", inc: 2.5, ss: "A2" }
  ]},
  { id: "tue", name: "Day 2", weekday: "Tuesday", focus: "Legs A: quads + hamstrings", warm: "lower", ex: [
    { n: "Leverage squat machine", cue: "leverage-squat-machine", s: 3, dl: 2, r: "6–10", rest: "2–3 min", note: "Brace, toes out 15–30°, knees over toes.", inc: 5 },
    { n: "Romanian deadlift", cue: "romanian-deadlift", s: 3, dl: 2, r: "8–10", rest: "2–3 min", note: "Hips back, stop at the hamstring stretch, flat back.", inc: 5 },
    { n: "Leg extension", cue: "leg-extension", s: 2, dl: 1, r: "12–15", rest: "60–90 sec", note: "Squeeze for 1 second at the top.", inc: 2.5 },
    { n: "Lying leg curl", cue: "lying-seated-leg-curl", s: 2, dl: 1, r: "10–15", rest: "60–90 sec", note: "Hips stay down, slow lowering.", inc: 2.5 },
    { n: "Standing calf raise", cue: "standing-calf-raise", s: 4, dl: 2, r: "10–15", rest: "60–90 sec", note: "Full stretch at the bottom, pause at the top.", inc: 5 },
    { n: "Cable crunch", cue: "cable-crunch", s: 2, dl: 1, r: "12–15", rest: "45–60s (pair)", note: "Curl ribs to pelvis, exhale fully.", inc: 2.5, ss: "A1", block: "Abs superset A · do A1 then A2, rest after the pair" },
    { n: "Dead bug", cue: "dead-bug", s: 2, dl: 1, r: "8–10/side", rest: "45–60s (pair)", note: "Lower back flat on the floor.", m: "reps", ss: "A2" }
  ]},
  { id: "wed", name: "Day 3", weekday: "Wednesday", focus: "Zone 2 cardio + mobility", warm: "cardio",
    info: "30–40 min of Zone 2 cardio on a bike, incline treadmill or elliptical: you should be able to speak in short sentences. Then 5–10 min of mobility. Week 8: 20–30 min, easy.", ex: [
    { n: "Zone 2 cardio", cue: "zone-2-cardio", s: 1, dl: 1, r: "30–40 min", rest: "", note: "Log minutes and average heart rate. Put the machine you used in the session notes.", m: "zone2", norest: true },
    { n: "Zone 2 talk test", cue: "zone-2-cardio", s: 1, dl: 1, r: "Could speak in short sentences", rest: "", note: "Tick if you stayed conversational the whole time.", m: "check", norest: true },
    { n: "Mobility", s: 1, dl: 1, r: "5–10 min", rest: "", note: "Use the Mobility block on the Warm-up tab.", m: "check", norest: true }
  ]},
  { id: "thu", name: "Day 4", weekday: "Thursday", focus: "Back thickness + chest", warm: "upper", ex: [
    { n: "Chest-supported row", cue: "chest-supported-row", s: 3, dl: 2, r: "8–10", rest: "2–3 min", note: "Shoulder blades back and down, pull to the ribs.", inc: 2.5 },
    { n: "Plate-loaded back row", cue: "plate-loaded-back-row", s: 2, dl: 1, r: "10–12", rest: "2 min", note: "Pause 1 second at the top.", inc: 2.5 },
    { n: "Seated cable row", cue: "seated-cable-row", s: 2, dl: 1, r: "10–12", rest: "90–120 sec", note: "Chest up, elbows to ribs.", inc: 2.5 },
    { n: "Incline machine press", cue: "incline-machine-press", s: 3, dl: 2, r: "8–12", rest: "2 min", note: "Shoulder blades pinned, press to the upper chest.", inc: 2.5 },
    { n: "Flat dumbbell press", cue: "flat-dumbbell-press", s: 2, dl: 1, r: "8–12", rest: "2 min", note: "Log one dumbbell.", inc: 2 },
    { n: "Reverse pec deck", cue: "reverse-pec-deck", s: 3, dl: 2, r: "12–20", rest: "60–90 sec", note: "Elbows wide, squeeze the shoulder blades.", inc: 2.5 },
    { n: "Face pull", cue: "face-pull", s: 2, dl: 1, r: "12–20", rest: "60–90 sec", note: "Rope to forehead, elbows high.", inc: 2.5 },
    { n: "Machine lateral raise", cue: "machine-lateral-raise", s: 3, dl: 2, r: "12–20", rest: "60–90 sec", note: "Stop at shoulder height, no shrug.", inc: 2.5 },
    { n: "Ab-wheel rollout (or chosen alt)", cue: "ab-wheel-rollout", s: 2, dl: 1, r: "6–12", rest: "60–90 sec", note: "Alternatives: stability-ball rollout (8–12), TRX/body saw (20–30 s), or long-lever plank (20–40 s).", m: "reps" }
  ]},
  { id: "fri", name: "Day 5", weekday: "Friday", focus: "Legs B: quads + glutes + hamstrings", warm: "lower", ex: [
    { n: "Hack squat", cue: "hack-squat", s: 3, dl: 2, r: "8–10", rest: "2–3 min", note: "Knees over toes, heels down, chest tall.", inc: 5 },
    { n: "Leg press", cue: "leg-press", s: 2, dl: 1, r: "10–12", rest: "2 min", note: "Full range, don't lock out.", inc: 5 },
    { n: "Split squat", cue: "split-squat", s: 2, dl: 1, r: "8–10/leg", rest: "90–120 sec", note: "Long stance, slight forward lean.", inc: 2 },
    { n: "Hip thrust machine", cue: "hip-thrust-machine", s: 2, dl: 1, r: "8–12", rest: "90–120 sec", note: "Ribs down, chin tucked, squeeze 1 second.", inc: 5 },
    { n: "Seated or lying leg curl", cue: "lying-seated-leg-curl", s: 2, dl: 1, r: "10–15", rest: "60–90 sec", note: "Hips stay down, slow lowering.", inc: 2.5 },
    { n: "Hip abduction machine", cue: "hip-abduction-machine", s: 2, dl: 1, r: "12–20", rest: "60–90 sec", note: "Controlled, pause at the end.", inc: 2.5 },
    { n: "Seated calf raise", cue: "seated-calf-raise", s: 5, dl: 3, r: "12–15", rest: "60–90 sec", note: "Full stretch at the bottom, no bouncing.", inc: 5 },
    { n: "Hanging knee raise", cue: "hanging-knee-raise", s: 2, dl: 1, r: "10–15", rest: "45–60s (pair)", note: "No swinging, curl the pelvis up.", m: "reps", ss: "A1", block: "Abs superset A · do A1 then A2, rest after the pair" },
    { n: "Side plank", cue: "side-plank", s: 2, dl: 1, r: "20–40s/side", rest: "45–60s (pair)", note: "Log seconds per side.", m: "sec", ss: "A2" }
  ]},
  { id: "sat", name: "Day 6", weekday: "Saturday", focus: "Shoulders + arms + traps + forearms", warm: "upper",
    info: "Conventional sets, no supersets. Rest fully for technique.", ex: [
    { n: "Shoulder press machine", cue: "machine-shoulder-press", s: 2, dl: 1, r: "8–10", rest: "2 min", note: "Ribs down, glutes tight, press straight up.", inc: 2.5 },
    { n: "Dumbbell lateral raise", cue: "dumbbell-lateral-raise", s: 3, dl: 2, r: "12–20", rest: "60–90 sec", note: "Slight forward lean, lead with the elbow.", inc: 1 },
    { n: "Rear-delt fly (reverse pec deck or cable)", cue: "rear-delt-cable-fly", s: 3, dl: 2, r: "12–20", rest: "60–90 sec", note: "Chest up, elbows wide.", inc: 2.5 },
    { n: "Incline dumbbell curl", cue: "incline-dumbbell-curl", s: 2, dl: 1, r: "8–12", rest: "60–90 sec", note: "Full stretch at the bottom. Log one dumbbell.", inc: 1 },
    { n: "Preacher curl", cue: "preacher-curl", s: 2, dl: 1, r: "10–12", rest: "60–90 sec", note: "No swinging, control the lowering.", inc: 2.5 },
    { n: "Overhead cable triceps extension", cue: "overhead-cable-triceps-extension", s: 2, dl: 1, r: "10–15", rest: "60–90 sec", note: "Full stretch overhead.", inc: 2.5 },
    { n: "Rope triceps pushdown", cue: "rope-triceps-pushdown", s: 2, dl: 1, r: "10–15", rest: "60–90 sec", note: "Elbows pinned, full lockout.", inc: 2.5 },
    { n: "Dumbbell or machine shrug", cue: "shrug", s: 2, dl: 1, r: "10–15", rest: "60–90 sec", note: "1 second hold at the top.", inc: 2 },
    { n: "Cable/EZ-bar reverse curl (light, pain-free)", cue: "reverse-curl", s: 2, dl: 1, r: "12–15", rest: "60–90 sec", note: "Keep it light and pain-free.", inc: 2.5 }
  ]}
];

const RULES = [
  "Progression: work within the rep range at 1–2 reps in reserve (RIR). When every working set reaches the top of the range with sound technique, add the smallest practical load.",
  "Week 8 deload & diet break: keep the same working weights as Week 7, do 40% fewer sets (Zym switches on Deload week automatically), and eat at maintenance calories.",
  "Warm-up: 4–5 min easy bike or treadmill, 3–5 dynamic movements, then 2–3 progressive warm-up sets on the first compound lift. Warm-up sets don't count.",
  "Weekly split: Mon back width + chest · Tue legs A · Wed Zone 2 cardio + mobility · Thu back thickness + chest · Fri legs B · Sat shoulders + arms · Sun full rest.",
  "Recovery red flags: if performance falls across several sessions, soreness persists, or sessions regularly run past 75 min, cut optional isolation volume or reassess recovery."
];

const EXTRA_DAYS = [
  { t: "Sunday: full rest", d: "No training. A walk and the longer stretches on the Warm-up tab are fine if you feel stiff." }
];

const WARMUP = {
  intro: "Lifting days: general warm-up, the 3-minute posture reset, then the lower- or upper-body block. Ramp-up sets on your first compound lift don't count as working sets. Wednesday: mobility after your cardio.",
  blocks: [
    { id: "general", title: "General warm-up", when: "Every lifting day", days: ["mon", "tue", "thu", "fri", "sat"], drills: [
      { n: "Easy bike or treadmill", dose: "4–5 min", cue: "Easy pace, just get warm", why: "Raises body temperature" },
      { n: "Dynamic movements", dose: "3–5 moves", cue: "Use the reset and block below", why: "Prepares the joints you're about to load" },
      { n: "Ramp-up sets", dose: "2–3 sets", cue: "Progressively heavier on your first compound lift", why: "Not counted as working sets" }
    ]},
    { id: "reset", title: "3-minute reset", when: "Every session", days: ["mon", "tue", "wed", "thu", "fri", "sat"], drills: [
      { n: "Lying breathing, knees bent", dose: "5 slow breaths", cue: "Exhale fully until your ribs drop and your lower back flattens", why: "Resets the forward pelvic tilt" },
      { n: "Cat-camel", dose: "8 slow reps", cue: "Move through the whole spine", why: "Warms the spine up" },
      { n: "Glute bridge with a 3-second hold", dose: "8 reps", cue: "Ribs down, squeeze glutes, no lower-back arch", why: "Switches on the glutes that counter the tilt" },
      { n: "Dead bug", dose: "6 per side", cue: "Lower back stays flat on the floor", why: "Core control" }
    ]},
    { id: "lower", title: "Lower-body block", when: "Leg days (Tue, Fri) · about 5 min", days: ["tue", "fri"], drills: [
      { n: "Half-kneeling hip flexor stretch with glute squeeze", dose: "2 × 20–30 s per side", cue: "Tuck the tailbone, squeeze the back glute, feel the front of the hip", why: "Tight hip flexors pull the pelvis forward" },
      { n: "90/90 hip switches", dose: "8 per side", cue: "Sit tall, move slowly", why: "Hip rotation for squat depth" },
      { n: "Short-foot exercise", dose: "2 × 8 per foot, 5 s hold", cue: "Lift the arch without curling your toes", why: "Flat arches" },
      { n: "Wall calf stretch, knee straight then bent", dose: "30 s per side", cue: "Heel stays down", why: "Ankle mobility for squats" },
      { n: "Bodyweight squat, toes out 15–30°", dose: "8 reps", cue: "Knees track over toes, push the floor apart", why: "Rehearses the movement pattern" },
      { n: "Lateral band walk", dose: "10 steps each way", cue: "Stay low, no leaning", why: "Glute medius and knee control" }
    ]},
    { id: "upper", title: "Upper-body block", when: "Upper days (Mon, Thu, Sat) · about 5 min", days: ["mon", "thu", "sat"], drills: [
      { n: "Thoracic extension over a foam roller", dose: "8 slow reps", cue: "Support your head, extend over the roller at mid-back", why: "Rounded upper back" },
      { n: "Open book rotation", dose: "8 per side", cue: "Follow your hand with your eyes", why: "Upper-back rotation" },
      { n: "Wall slides", dose: "10 reps", cue: "Back, hips and head touching the wall, arms slide up", why: "Shoulders back and down" },
      { n: "Doorway pec stretch", dose: "2 × 20–30 s per side", cue: "Elbow at shoulder height, don't force it", why: "Tight chest pulls shoulders forward" },
      { n: "Band pull-apart", dose: "15 reps", cue: "Pull to chest height, squeeze shoulder blades, no shrug", why: "Mid-back activation" },
      { n: "Chin tucks", dose: "8 reps, 3 s hold", cue: "Glide the head straight back, don't tilt down", why: "Forward head position" },
      { n: "Scapular pull-up", dose: "8 reps", cue: "Arms straight, pull the shoulder blades down", why: "Lat and shoulder-blade control before pull-ups", only: "mon" }
    ]},
    { id: "mobility", title: "Mobility", when: "Wednesday after cardio · 5–10 min", days: ["wed"], drills: [
      { n: "Half-kneeling hip flexor stretch", dose: "45–60 s per side", cue: "Tuck the tailbone, squeeze the back glute", why: "Forward pelvic tilt" },
      { n: "Couch stretch", dose: "45–60 s per side", cue: "Ribs down, don't arch", why: "Hip flexors and quads" },
      { n: "Doorway pec stretch", dose: "45–60 s per side", cue: "Elbow at shoulder height", why: "Rounded shoulders" },
      { n: "Child's pose with arm reach", dose: "45–60 s", cue: "Sink the hips back, reach long", why: "Lats" },
      { n: "Thread the needle", dose: "45–60 s per side", cue: "Rotate through the upper back", why: "Upper-back mobility" }
    ]}
  ],
  stretches: {
    title: "Longer stretches",
    when: "After training or on Sunday · 45–60 s each, 2 rounds",
    items: ["Half-kneeling hip flexor stretch", "Couch stretch", "Doorway pec stretch", "Child's pose with arm reach (lats)", "Thread the needle (upper back)"]
  },
  habits: [
    "Stand with ribs stacked over your pelvis, glutes lightly squeezed and chin slightly tucked.",
    "Every hour of sitting, stand up and take 5 slow breaths with your ribs down.",
    "Wear shoes or walk barefoot on varied surfaces to keep your feet active."
  ],
  progress: [
    "Take the same side-on photo every 2 weeks in a relaxed stance.",
    "Wall test: heels, hips, shoulders and head close to the wall, with only a hand-thick gap at your lower back.",
    "Expect visible changes in 6 to 12 weeks. If any drill hurts, stop and see a physiotherapist."
  ]
};

const MOVEMENT = {
  "title": "Exercise Technique Cues & Reference Guide",
  "intro": "Companion guide to the final weekly physique programme. Use these cues as a quick checklist, not as a substitute for coaching or pain-free technique. Exercise demonstrations can differ by machine design and individual anatomy. Use the linked video-search references to compare a few reputable demonstrations, then keep your setup consistent.",
  "sections": [
    {
      "title": "Back width",
      "items": [
        {
          "id": "pull-up-shoulder-width-overhand",
          "n": "Pull-up (shoulder-width overhand)",
          "c": "Start from a controlled hang; brace your trunk; initiate by drawing shoulder blades down; drive elbows towards ribs; avoid kicking or craning the neck. Stop short of painful shoulder positions. Neutral grip is a good swap if more comfortable.",
          "url": "https://www.youtube.com/results?search_query=proper+pull+up+form+shoulder+width"
        },
        {
          "id": "neutral-grip-lat-pulldown",
          "n": "Neutral-grip lat pulldown",
          "c": "Set thighs firmly under pads; lean back only slightly; pull handles towards upper chest; drive elbows down, not hands back; control the return to a full comfortable stretch without shrugging.",
          "url": "https://www.youtube.com/results?search_query=neutral+grip+lat+pulldown+proper+form"
        },
        {
          "id": "single-arm-cable-lat-pulldown",
          "n": "Single-arm cable lat pulldown",
          "c": "Set cable high; stagger stance and brace; allow a controlled overhead reach; pull elbow down towards hip; keep torso quiet and avoid twisting to finish the rep.",
          "url": "https://www.youtube.com/results?search_query=single+arm+cable+lat+pulldown+form"
        },
        {
          "id": "straight-arm-cable-pulldown",
          "n": "Straight-arm cable pulldown",
          "c": "Use a slight elbow bend that stays fixed; hinge very slightly; pull bar/rope down towards thighs by moving shoulders, not by turning it into a triceps pushdown; control the overhead return.",
          "url": "https://www.youtube.com/results?search_query=straight+arm+cable+pulldown+proper+form"
        }
      ]
    },
    {
      "title": "Back thickness and rear delts",
      "items": [
        {
          "id": "chest-supported-row",
          "n": "Chest-supported row",
          "c": "Set chest firmly on pad; brace; pull elbows back along the intended path; pause briefly without shrugging; lower under control. Avoid lifting chest off pad to move more weight.",
          "url": "https://www.youtube.com/results?search_query=chest+supported+row+proper+form"
        },
        {
          "id": "plate-loaded-back-row",
          "n": "Plate-loaded back row",
          "c": "Adjust seat so handles align comfortably; keep chest supported if machine allows; pull elbows back without excessive torso movement; use full controlled reach; don't force shoulder extension behind the body.",
          "url": "https://www.youtube.com/results?search_query=plate+loaded+row+machine+proper+form"
        },
        {
          "id": "seated-cable-row",
          "n": "Seated cable row",
          "c": "Sit tall with knees softly bent; brace; reach forward through shoulder blades without rounding lower back; row towards lower ribs/waist; avoid rocking the torso to move the stack.",
          "url": "https://www.youtube.com/results?search_query=seated+cable+row+proper+form"
        },
        {
          "id": "reverse-pec-deck",
          "n": "Reverse pec deck",
          "c": "Set handles around shoulder height; chest stays on pad; maintain a soft elbow bend; sweep arms out and back; think elbows moving wide; avoid shrugging or turning it into a row.",
          "url": "https://www.youtube.com/results?search_query=reverse+pec+deck+rear+delt+proper+form"
        },
        {
          "id": "face-pull",
          "n": "Face pull",
          "c": "Set rope around upper-chest to face height; pull towards forehead/nose; separate hands as rope approaches; keep ribs down and avoid leaning back; use a load that allows clean shoulder rotation.",
          "url": "https://www.youtube.com/results?search_query=face+pull+proper+form+rear+delts"
        }
      ]
    },
    {
      "title": "Chest and shoulders",
      "items": [
        {
          "id": "incline-dumbbell-press",
          "n": "Incline dumbbell press",
          "c": "Use a modest bench incline (roughly 20–30° as a starting point); set shoulder blades comfortably back/down; lower dumbbells under control; wrists stacked over elbows; press up without bouncing or over-arching.",
          "url": "https://www.youtube.com/results?search_query=incline+dumbbell+press+proper+form"
        },
        {
          "id": "incline-machine-press",
          "n": "Incline machine press",
          "c": "Adjust seat so handles begin around upper-chest level; keep back supported; press smoothly; avoid locking aggressively or letting shoulders roll forward at the bottom.",
          "url": "https://www.youtube.com/results?search_query=incline+chest+press+machine+proper+form"
        },
        {
          "id": "flat-dumbbell-press",
          "n": "Flat dumbbell press",
          "c": "Keep feet planted and shoulder blades stable; lower dumbbells to a comfortable chest-level depth; forearms roughly vertical; press without clanking weights or bouncing at the bottom.",
          "url": "https://www.youtube.com/results?search_query=flat+dumbbell+bench+press+proper+form"
        },
        {
          "id": "low-to-high-cable-fly",
          "n": "Low-to-high cable fly",
          "c": "Set pulleys low; use a soft fixed elbow bend; bring hands up and in towards upper chest; keep ribs stacked over pelvis; avoid turning it into a press or using momentum.",
          "url": "https://www.youtube.com/results?search_query=low+to+high+cable+fly+proper+form"
        },
        {
          "id": "machine-shoulder-press",
          "n": "Machine shoulder press",
          "c": "Adjust seat so handles start around ear/shoulder height; brace and keep ribs down; press in a comfortable plane; stop before painful lockout; don't force excessive depth.",
          "url": "https://www.youtube.com/results?search_query=machine+shoulder+press+proper+form"
        },
        {
          "id": "cable-lateral-raise",
          "n": "Cable lateral raise",
          "c": "Stand slightly away from pulley; lead with elbow; raise arm in scapular plane (slightly forward of directly sideways); stop around shoulder height or a comfortable range; avoid swinging and shrugging.",
          "url": "https://www.youtube.com/results?search_query=single+arm+cable+lateral+raise+proper+form"
        },
        {
          "id": "machine-lateral-raise",
          "n": "Machine lateral raise",
          "c": "Align upper arm/pad with machine pivot as designed; sit tall; raise elbows out smoothly; avoid shrugging; lower slowly and keep tension without bouncing at bottom.",
          "url": "https://www.youtube.com/results?search_query=machine+lateral+raise+proper+form"
        },
        {
          "id": "dumbbell-lateral-raise",
          "n": "Dumbbell lateral raise",
          "c": "Use light-to-moderate dumbbells; slight elbow bend; raise in a slight forward arc; lead with elbows; stop around shoulder height; no torso swing or shrugging.",
          "url": "https://www.youtube.com/results?search_query=dumbbell+lateral+raise+proper+form"
        },
        {
          "id": "rear-delt-cable-fly",
          "n": "Rear-delt cable fly",
          "c": "Set cables around shoulder height; use a soft elbow bend; move arms out/back while keeping torso still; think wide arc, not a heavy row; control the return.",
          "url": "https://www.youtube.com/results?search_query=cable+rear+delt+fly+proper+form"
        }
      ]
    },
    {
      "title": "Arms, traps and forearms",
      "items": [
        {
          "id": "cable-ez-bar-curl",
          "n": "Cable/EZ-bar curl",
          "c": "Keep elbows near sides; avoid shoulder swing; curl through a comfortable range; lower slowly; keep wrists neutral rather than letting them fold back.",
          "url": "https://www.youtube.com/results?search_query=ez+bar+biceps+curl+proper+form"
        },
        {
          "id": "incline-dumbbell-curl",
          "n": "Incline dumbbell curl",
          "c": "Keep upper back on bench; let arms hang comfortably; keep upper arms relatively still; curl without swinging shoulders forward; lower under control and avoid forcing a deep stretch if it irritates the shoulder.",
          "url": "https://www.youtube.com/results?search_query=incline+dumbbell+curl+proper+form"
        },
        {
          "id": "preacher-curl",
          "n": "Preacher curl",
          "c": "Set armpits comfortably near pad top; keep upper arms supported; extend only as far as elbows tolerate; curl without lifting upper arms; avoid bouncing at bottom.",
          "url": "https://www.youtube.com/results?search_query=preacher+curl+proper+form"
        },
        {
          "id": "rope-triceps-pushdown",
          "n": "Rope triceps pushdown",
          "c": "Keep elbows close to sides; brace torso; extend elbows without leaning bodyweight onto rope; separate rope ends near bottom if comfortable; return slowly without elbows drifting forward excessively.",
          "url": "https://www.youtube.com/results?search_query=rope+triceps+pushdown+proper+form"
        },
        {
          "id": "overhead-cable-triceps-extension",
          "n": "Overhead cable triceps extension",
          "c": "Use a stable split stance; keep upper arms pointed up; allow elbows to bend for a comfortable stretch; extend without flaring ribs or arching lower back; choose load that doesn't pull shoulders painfully.",
          "url": "https://www.youtube.com/results?search_query=overhead+cable+triceps+extension+proper+form"
        },
        {
          "id": "shrug",
          "n": "Shrug",
          "c": "Stand tall with arms long; elevate shoulders vertically without rolling them; pause briefly at top; lower slowly. Avoid bouncing or using neck movement.",
          "url": "https://www.youtube.com/results?search_query=dumbbell+shrug+proper+form"
        },
        {
          "id": "reverse-curl",
          "n": "Reverse curl",
          "c": "Use light EZ-bar or cable; palms face down; keep wrists straight; curl by bending elbows without swinging; use conservative load. Stop if forearm, wrist or elbow pain appears.",
          "url": "https://www.youtube.com/results?search_query=ez+bar+reverse+curl+proper+form"
        }
      ]
    },
    {
      "title": "Legs and calves",
      "items": [
        {
          "id": "leverage-squat-machine",
          "n": "Leverage squat machine",
          "c": "Set feet where knees track comfortably over toes; brace before descent; lower under control to your available depth without pelvis tucking or heels lifting; drive through whole foot.",
          "url": "https://www.youtube.com/results?search_query=leverage+squat+machine+proper+form"
        },
        {
          "id": "romanian-deadlift",
          "n": "Romanian deadlift",
          "c": "Soften knees; push hips back; keep bar/dumbbells close to legs; maintain neutral spine; stop when hamstrings limit further hinge; stand by driving hips forward, not leaning back.",
          "url": "https://www.youtube.com/results?search_query=romanian+deadlift+proper+form"
        },
        {
          "id": "leg-extension",
          "n": "Leg extension",
          "c": "Align knee joint with machine pivot; pad rests above ankle; extend smoothly; pause briefly; lower slowly. Avoid jerking or forcing painful lockout.",
          "url": "https://www.youtube.com/results?search_query=leg+extension+proper+form"
        },
        {
          "id": "lying-seated-leg-curl",
          "n": "Lying/seated leg curl",
          "c": "Align knee with machine pivot; keep hips/pelvis against pad; curl without lifting hips; control the eccentric; use full comfortable range.",
          "url": "https://www.youtube.com/results?search_query=lying+leg+curl+proper+form"
        },
        {
          "id": "hack-squat",
          "n": "Hack squat",
          "c": "Keep back and hips supported; feet positioned for comfortable knee tracking; descend under control; avoid pelvis rolling off pad; push evenly through feet.",
          "url": "https://www.youtube.com/results?search_query=hack+squat+machine+proper+form"
        },
        {
          "id": "leg-press",
          "n": "Leg press",
          "c": "Set feet about shoulder width as comfortable; lower until just before pelvis/lower back rounds; knees track with toes; don't bounce or force depth; avoid hard knee lockout.",
          "url": "https://www.youtube.com/results?search_query=leg+press+proper+form"
        },
        {
          "id": "split-squat",
          "n": "Split squat",
          "c": "Use a stance that allows front heel to stay planted; lower vertically under control; front knee tracks over toes; use support if balance limits leg effort; keep torso position consistent.",
          "url": "https://www.youtube.com/results?search_query=split+squat+proper+form"
        },
        {
          "id": "hip-thrust-machine",
          "n": "Hip thrust machine",
          "c": "Set pad across hip crease; tuck chin slightly and brace; drive through feet; finish with hips extended and ribs down; avoid over-arching lower back at top.",
          "url": "https://www.youtube.com/results?search_query=hip+thrust+machine+proper+form"
        },
        {
          "id": "hip-abduction-machine",
          "n": "Hip abduction machine",
          "c": "Sit upright with pelvis stable; press knees outward smoothly; pause briefly; return slowly without letting stack slam or rocking torso.",
          "url": "https://www.youtube.com/results?search_query=hip+abduction+machine+proper+form"
        },
        {
          "id": "standing-calf-raise",
          "n": "Standing calf raise",
          "c": "Keep knees mostly straight; lower heel into a comfortable stretch; rise as high as possible without bouncing; pause at top; use full controlled range.",
          "url": "https://www.youtube.com/results?search_query=standing+calf+raise+proper+form"
        },
        {
          "id": "seated-calf-raise",
          "n": "Seated calf raise",
          "c": "Keep knees bent and pad secure; lower heels under control; rise fully onto balls of feet; pause at top and avoid bouncing.",
          "url": "https://www.youtube.com/results?search_query=seated+calf+raise+proper+form"
        }
      ]
    },
    {
      "title": "Core and cardio",
      "items": [
        {
          "id": "cable-crunch",
          "n": "Cable crunch",
          "c": "Keep hips relatively fixed; exhale and curl ribcage towards pelvis; avoid simply hinging at hips or pulling with arms; return slowly.",
          "url": "https://www.youtube.com/results?search_query=cable+crunch+proper+form"
        },
        {
          "id": "dead-bug",
          "n": "Dead bug",
          "c": "Keep lower back gently controlled against floor; move opposite arm and leg slowly; shorten range if back arches; breathe steadily.",
          "url": "https://www.youtube.com/results?search_query=dead+bug+exercise+proper+form"
        },
        {
          "id": "hanging-knee-raise",
          "n": "Hanging knee raise",
          "c": "Start from a controlled hang; brace and curl pelvis upward as knees rise; minimise swinging; lower slowly. Use captain's chair if grip limits abs.",
          "url": "https://www.youtube.com/results?search_query=hanging+knee+raise+proper+form"
        },
        {
          "id": "side-plank",
          "n": "Side plank",
          "c": "Elbow under shoulder; body in straight line; lift hips and brace; avoid rotating chest or letting hips sag; use knees-bent version to scale.",
          "url": "https://www.youtube.com/results?search_query=side+plank+proper+form"
        },
        {
          "id": "ab-wheel-rollout",
          "n": "Ab-wheel rollout",
          "c": "Start kneeling with glutes lightly engaged and ribs down; roll only as far as you can prevent lower-back extension; return by bringing wheel back under shoulders/hips; progress range gradually.",
          "url": "https://www.youtube.com/results?search_query=ab+wheel+rollout+proper+form"
        },
        {
          "id": "stability-ball-rollout",
          "n": "Stability-ball rollout",
          "c": "Kneel with forearms on ball; brace and roll ball forward while maintaining ribs-down position; stop before lower back arches; pull back smoothly.",
          "url": "https://www.youtube.com/results?search_query=stability+ball+abdominal+rollout+proper+form"
        },
        {
          "id": "zone-2-cardio",
          "n": "Zone 2 cardio",
          "c": "Choose a sustainable pace; breathing is elevated but conversation remains possible in short sentences. Avoid turning the recovery day into a hard conditioning workout.",
          "url": "https://www.youtube.com/results?search_query=zone+2+cardio+talk+test+explained"
        }
      ]
    }
  ],
  "rules": [
    "Use a controlled eccentric (lowering phase); don't deliberately make every repetition extremely slow.",
    "Choose a range of motion you can control without joint pain or losing trunk position.",
    "Keep most working sets 1–2 reps shy of technical failure; avoid grinding compound repetitions.",
    "Warm-up sets should prepare you for working sets, not fatigue you.",
    "Stop a movement if you experience sharp pain, numbness or worsening symptoms; adjust the setup or seek qualified in-person assessment.",
    "Use reference videos to understand setup and movement path, but machine geometry and individual proportions may require small adjustments."
  ]
};
