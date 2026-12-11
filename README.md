# Zym

A workout tracker for Android, hosted free on GitHub Pages. Install it from Chrome and it opens full-screen from your home screen like a normal app, and it works offline at the gym.

## Tabs

| Tab | What it does |
|---|---|
| **Exercises** | The **16-Week Progressive Physique Tracker**: Day 1 Mon back width + chest, Day 2 Tue legs A, Day 3 Wed Zone 2 cardio + mobility, Day 4 Thu back thickness + chest, Day 5 Fri legs B, Day 6 Sat shoulders + arms (Sunday rest). Set your **Week 1 start date** once and Zym shows "Week X of 16" with the phase and nutrition target, and switches on the **Week 8 deload** automatically (only the "Keep" sets). Each set shows **last time's weight and reps in grey**: type over them or tap ✓. Every exercise has its own rest timer. Supersets are tagged A1/A2. Zone 2 logs minutes + heart rate, side plank logs seconds. Each session saves RIR, notes and volume (kg). |
| **Movement** | Your **Exercise Technique Cues & Reference Guide**: step-by-step cues for every exercise, grouped by area, with the days each one is used, a **▶ Watch demos** link (YouTube search) and the general technique and safety rules. Searchable. Each exercise's **Cues** button on the Exercises tab opens its own entry. |
| **Warm-up** | Read-only. Lifting days: general warm-up (bike, dynamic moves, ramp-up sets), the 3-minute posture reset, then the lower or upper block. Wednesday: reset + mobility. |
| **Running** | One screen. Log a run (date, minutes, speed in km/h) at the top. Your runs are listed below, latest first and highlighted. Scroll for older runs. |
| **Body** | Manual log for your body assessment scores: date, time, weight and BMI. Latest entry on top. |

⚙ **Settings** has the programme start date, install check, **Export/Import backup** and erase all.

## Put it on GitHub (about 5 minutes)

1. On github.com, create a new **public** repository, for example `zym`.
2. Click **Add file → Upload files**, then select **all the files in this folder** (there are no subfolders) and commit. `index.html` must sit at the top level of the repo, next to `manifest.webmanifest` and the `.png` icons.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, then **Save**.
4. Wait 1–2 minutes. Your app is live at `https://<your-username>.github.io/zym/`.

## Install it on your Android phone

1. Open the URL above in the **Chrome app** (not inside Gmail, GitHub or another app, and not Incognito).
2. Tap **⋮ → Install app** (or **Add to home screen → Install**). You can also open **⚙ Settings → Install** inside Zym and tap **Install Zym**.
3. **Zym** shows up in your app drawer with the dumbbell icon and opens full-screen.

### If Install is greyed out (only "Create shortcut" works)
Open Zym in Chrome, then go to **⚙ Settings → Check setup**. It lists every file Chrome needs and marks missing ones with ✗.
- **A file shows ✗:** upload it to the repo next to `index.html`, wait about 2 minutes for Pages to redeploy, and reload. Missing icons are the most common cause, because GitHub's upload picker can't select folders.
- **Everything shows ✓:** reload the page once and wait a few seconds. Check that you're in the Chrome app itself and not Incognito.
- **Work-managed phone:** your admin may block web app installs. Use your personal Chrome profile instead.
- **An old Zym or shortcut is already on the home screen:** remove it, then install again.

### Optional: a real APK file
Paste your GitHub Pages URL into https://www.pwabuilder.com, choose **Android → Generate package**, and it builds a signed APK/AAB you can sideload or publish to Play. Same app and same files, so nothing changes here.

## Your data

- Everything is saved **on your phone only** (browser storage). No account, no server.
- Uninstalling the app or clearing Chrome's site data **deletes it**. Use **⚙ → Export backup** now and then. The JSON file restores with **Import backup**, also on a new phone.

## Changing the plan

All exercises, warm-ups and cues live in **`data.js`**. Edit it on GitHub (pencil icon) to change exercises, sets, rep ranges, rest times or weight increments (`inc`). History is linked by exercise **name**, so renaming an exercise starts a fresh history for it.

After **any** file change, open `sw.js` and bump the number in `const CACHE = "zym-v14"` (to `"zym-v15"`, and so on) so phones download the new version. Then close and reopen the app once or twice.

## Files

```
index.html            app shell
styles.css            styling (light, subtle teal theme)
app.js                all app logic
data.js               your plan, warm-up and movement cues  ← edit this
manifest.webmanifest  app name, icon and colors for Android install
sw.js                 offline support
icon-*.png, maskable-*.png, apple-touch-icon.png   app icons (normal + maskable for Android)
```

## Notes

- Updating from an earlier version? Upload the new files over the old ones. Your saved data stays on the phone and keeps working, and old runs show in minutes.
- A rest timer keeps the screen awake while it runs, so it can beep and vibrate on time. If you lock the phone, Android pauses web apps. The timer still shows the right time when you come back, but the alert may be late.
- The progressive-overload logic follows your plan's rules: add reps at the same weight, and when every planned set reaches the top of the range, add load (upper +2.5 kg, lower +5 kg, isolation +1–2 kg). Same result 3 sessions in a row: drop about 10% and rebuild.
