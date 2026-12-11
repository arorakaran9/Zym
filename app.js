"use strict";
/* Zym: workout tracker. All data is stored on the device (localStorage). */

const VERSION = "2.4.1";

// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const parseDate = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const fmtDate = (s, year) => parseDate(s).toLocaleDateString(undefined, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });
const daysAgo = s => Math.round((parseDate(todayStr()) - parseDate(s)) / 864e5);
const relDay = s => { const n = daysAgo(s); return n < 0 ? "upcoming" : n === 0 ? "today" : n === 1 ? "yesterday" : `${n}d ago`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmtNum = w => String(Math.round(w * 100) / 100);
const fmtDur = sec => {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
};
const fmtDurLong = sec => {
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
};
const keyOf = n => n.trim().toLowerCase();
const range = r => {
  const m = String(r).match(/(\d+)\s*[–-]\s*(\d+)/);
  if (m) return [+m[1], +m[2]];
  const n = String(r).match(/\d+/);
  return n ? [+n[0], +n[0]] : [8, 12];
};
const restSec = t => {
  const nums = (String(t).match(/\d+/g) || ["90"]).map(Number);
  const v = Math.max(...nums);
  return /min/.test(t) ? v * 60 : v;
};
const e1rm = (w, r) => w * (1 + r / 30);
const round25 = w => Math.round(w / 2.5) * 2.5;
const dateTile = s => { const d = parseDate(s); return `<div class="tile"><b>${d.getDate()}</b><small>${d.toLocaleDateString(undefined, { month: "short" })}</small></div>`; };

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast("Could not save: storage is full or blocked"); } }
};
const KEYS = {
  sessions: "zym_sessions", drafts: "zym_drafts", runs: "zym_runs", body: "zym_body",
  rest: "zym_rest", program: "zym_program", ui: "zym_ui", timer: "zym_timer"
};
const DATA_KEYS = ["sessions", "drafts", "runs", "body", "rest", "program"];

const db = {
  sessions: store.get(KEYS.sessions, []), // [{id, day, date, ts, dur, ex:[{k, n, sets:[{w, r}]}]}]
  drafts: store.get(KEYS.drafts, {}),     // {dayId: {start, date, ex: {k: [{w, r, done}]}}}
  runs: store.get(KEYS.runs, []),         // [{id, date, min, speed}]  (v1 entries have sec)
  body: store.get(KEYS.body, []),         // [{id, date, time, w, bmi}] entered manually
  rest: store.get(KEYS.rest, {}),         // {exerciseKey: seconds} your own rest per exercise
  program: store.get(KEYS.program, { start: null }) // {start: "YYYY-MM-DD"} Monday of Week 1
};
const save = name => store.set(KEYS[name], db[name]);
const ui = Object.assign({ tab: "ex", day: 0, deload: null, deloadWeek: null, warmDay: null }, store.get(KEYS.ui, {}));
delete ui.tired;
const saveUi = () => store.set(KEYS.ui, ui);

let toastT;
function toast(msg, ms = 2400) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), ms);
}

// ---------- programme weeks ----------
function weekOf(dateStr) {
  if (!db.program || !db.program.start || !dateStr) return null;
  const n = Math.floor(Math.round((parseDate(dateStr) - parseDate(db.program.start)) / 864e5) / 7) + 1;
  return n >= 1 ? n : null;
}
// Deload is on automatically in Week 8; the toggle overrides it for that week only.
function deloadFor(week) {
  if (ui.deload != null && ui.deloadWeek === week) return ui.deload;
  return week === PROGRAM.deloadWeek;
}
let deloadNow = false;

// ---------- navigation ----------
const TITLES = { ex: "Zym", move: "Movement", warm: "Warm-up", run: "Running", body: "Body" };

function setTab(t) { ui.tab = t; saveUi(); render(); scrollTo(0, 0); }

function render() {
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === ui.tab));
  $("#title").textContent = TITLES[ui.tab] || "Zym";
  const v = $("#view");
  ({ ex: renderEx, move: renderMove, warm: renderWarm, run: renderRun, body: renderBody }[ui.tab] || renderEx)(v);
  paintTimer();
}

// ---------- exercises ----------
const sortedSessions = () => [...db.sessions].sort((a, b) => (b.date + b.ts).localeCompare(a.date + a.ts));

// What each exercise logs. "wr" = kg × reps (default), "kg" = weight only, "reps" = reps only,
// "time" = m:ss (lower is better), "check" = just tick when done.
const modeOf = ex => ex.m || "wr";
const FIELDS = {
  wr: [["w", "kg"], ["r", "Reps"]],
  kg: [["w", "kg"]],
  reps: [["r", "Reps"]],
  time: [["t", "Time"]],
  sec: [["r", "Sec"]],
  zone2: [["mn", "Minutes"], ["hr", "Avg HR"]],
  check: []
};
// "1:52", "1.52" or "1.5" (= 1:50) -> seconds. A plain number means minutes.
function parseTime(v) {
  const str = String(v ?? "").trim();
  if (!str) return NaN;
  const m = str.match(/^(\d+)(?:[:.,](\d{1,2}))?$/);
  if (!m) return NaN;
  const sec = m[2] === undefined ? 0 : +(m[2].length === 1 ? m[2] + "0" : m[2]);
  if (sec >= 60) return NaN;
  return +m[1] * 60 + sec;
}
function fmtSet(ex, s) {
  switch (modeOf(ex)) {
    case "kg": return `${fmtNum(s.w)} kg`;
    case "reps": return `${s.r} reps`;
    case "time": return fmtDur(s.t);
    case "check": return "✓";
    case "sec": return `${s.r}s`;
    case "zone2": return `${fmtNum(s.mn)} min${s.hr ? ` · ${s.hr} bpm` : ""}`;
    default: return `${fmtNum(s.w)}×${s.r}`;
  }
}
function setScore(ex, s) { // higher is better
  switch (modeOf(ex)) {
    case "kg": return s.w;
    case "reps": return s.r;
    case "time": return s.t > 0 ? -s.t : NaN;
    case "check": return NaN;
    case "sec": return s.r;
    case "zone2": return s.mn;
    default: return s.w > 0 ? e1rm(s.w, s.r) : NaN;
  }
}

function historyFor(k) { // newest first
  const out = [];
  for (const s of sortedSessions()) {
    const e = s.ex.find(x => x.k === k);
    if (e && e.sets.length) out.push({ date: s.date, id: s.id, sets: e.sets });
  }
  return out;
}
function bestSet(ex) {
  let best = null;
  for (const h of historyFor(keyOf(ex.n))) for (const s of h.sets) {
    const v = setScore(ex, s);
    if (isNaN(v)) continue;
    if (!best || v > best.v) best = { v, s, date: h.date };
  }
  return best;
}

function suggest(ex, hist) {
  if (!hist.length || modeOf(ex) !== "wr") return null;
  const [lo, hi] = range(ex.r);
  const inc = ex.inc || 0;
  const last = hist[0].sets;
  const topW = Math.max(...last.map(s => s.w));
  const atTop = last.filter(s => s.w === topW);
  const up = inc > 0 && atTop.length >= ex.s && atTop.every(s => s.r >= hi);
  const sig = h => { const t = Math.max(...h.sets.map(s => s.w)); return t + "|" + h.sets.filter(s => s.w === t).map(s => s.r).join(","); };
  const stall = !up && hist.length >= 3 && sig(hist[0]) === sig(hist[1]) && sig(hist[1]) === sig(hist[2]);
  return { up, stall, topW, lo, hi, inc };
}

const restFor = ex => db.rest[keyOf(ex.n)] ?? restSec(ex.rest);
function plannedSets(ex) { return deloadNow ? (ex.dl ?? Math.max(1, Math.round(ex.s * 0.6))) : ex.s; }
function draftSets(dayId, ex) {
  const d = db.drafts[dayId], k = keyOf(ex.n);
  if (d && d.ex && d.ex[k]) {
    // In a deload, hide extra sets that haven't been touched yet.
    const rows = d.ex[k].slice();
    const empty = s => !s.done && !s.w && !s.r && !s.t && !s.mn && !s.hr;
    while (deloadNow && rows.length > plannedSets(ex) && empty(rows[rows.length - 1])) rows.pop();
    return rows;
  }
  return Array.from({ length: plannedSets(ex) }, () => ({ w: "", r: "", t: "", mn: "", hr: "", done: false }));
}
function ensureDraft(dayId) {
  if (!db.drafts[dayId]) db.drafts[dayId] = { start: Date.now(), ex: {} };
  if (!db.drafts[dayId].ex) db.drafts[dayId].ex = {};
  return db.drafts[dayId];
}
function lastDone(dayId) {
  let best = null;
  for (const s of db.sessions) if (s.day === dayId && (!best || s.date > best)) best = s.date;
  return best;
}

// Greyed placeholders = exactly what you did last time for that set.
function setRow(i, s, prev, ex) {
  const m = modeOf(ex);
  const [lo, hi] = range(ex.r);
  const inputs = FIELDS[m].map(([f, label]) => {
    let p = "", fallback = label;
    if (f === "w") { p = prev && prev.w != null && !isNaN(prev.w) ? fmtNum(prev.w) : ""; fallback = "kg"; }
    if (f === "r") { p = prev && prev.r != null && !isNaN(prev.r) ? String(prev.r) : ""; fallback = lo === hi ? lo : `${lo}–${hi}`; }
    if (f === "t") { p = prev && prev.t > 0 ? fmtDur(prev.t) : ""; fallback = "m:ss"; }
    if (f === "mn") { p = prev && prev.mn > 0 ? fmtNum(prev.mn) : ""; fallback = lo === hi ? lo : `${lo}–${hi}`; }
    if (f === "hr") { p = prev && prev.hr > 0 ? String(prev.hr) : ""; fallback = "bpm"; }
    const attrs = f === "t" ? `type="text" inputmode="decimal"` : f === "w" || f === "mn" ? `type="number" inputmode="decimal" step="0.5" min="0"` : `type="number" inputmode="numeric" min="0"`;
    return `<input class="${f} num" ${attrs} value="${esc(s[f] ?? "")}" placeholder="${esc(p || fallback)}" data-p="${esc(p)}" aria-label="Set ${i + 1} ${label}">`;
  }).join("");
  const mid = m === "check" ? `<span class="chk-l">${esc(ex.r)}</span>` : inputs;
  return `<div class="set m-${m} ${s.done ? "done" : ""}" data-si="${i}">
    <span class="i">${i + 1}</span>
    ${mid}
    <button class="tick" data-act="tick" aria-label="Mark ${i + 1} done">✓</button>
  </div>`;
}

const FIRST_TIME = {
  wr: ex => `First time: pick a weight you can do for ${esc(ex.r)} reps with 1–2 left in the tank.`,
  kg: () => "First time: pick a moderate load and log it.",
  reps: () => "First time: log your reps.",
  time: () => "First time: go steady and log your time (e.g. 1:52 or 1.52).",
  check: () => "Tick when it's done.",
  sec: () => "First time: log how many seconds you held.",
  zone2: ex => `First time: aim for ${esc(ex.r)} at a pace where you can speak in short sentences.`
};

function exCard(day, ex, idx) {
  const k = keyOf(ex.n);
  const m = modeOf(ex);
  const sets = draftSets(day.id, ex);
  const hist = historyFor(k);
  const sg = suggest(ex, hist);
  const last = hist.length ? hist[0].sets : null;
  const prevFor = i => (last ? last[i] || last[last.length - 1] : null);
  let lastHtml = `<div class="last first">${FIRST_TIME[m](ex)}</div>`;
  let targetHtml = "";
  if (hist.length) {
    lastHtml = `<div class="last"><span class="last-h">Last time · ${fmtDate(hist[0].date)} <i>${relDay(hist[0].date)}</i></span><span class="num">${last.map(s => fmtSet(ex, s)).join("  ·  ")}</span></div>`;
    if (sg && sg.up) targetHtml = `<div class="target up">⬆ Ready to go up: ${fmtNum(sg.topW + sg.inc)} kg × ${sg.lo}</div>`;
    else if (sg) targetHtml = `<div class="target">Beat the grey numbers: +1 rep per set (top ${sg.hi})</div>`;
    else if (m === "time") targetHtml = `<div class="target">Beat it: faster than ${fmtDur(Math.min(...last.map(s => s.t)))}</div>`;
    else if (m === "kg") targetHtml = `<div class="target">Match ${fmtNum(Math.max(...last.map(s => s.w)))} kg, go heavier when it feels smooth</div>`;
    else if (m === "reps") targetHtml = `<div class="target">Beat the grey numbers</div>`;
    else if (m === "sec") targetHtml = `<div class="target">Beat the grey numbers: hold a little longer</div>`;
    else if (m === "zone2") targetHtml = `<div class="target">Target ${esc(ex.r)} in Zone 2</div>`;
  }
  const unit = ex.s === 1 ? "session" : "sets";
  const amount = m === "wr" ? `${esc(ex.r)} reps` : esc(ex.r);
  const head = m === "check" ? "" : `<div class="set-head m-${m}"><span>Set</span>${FIELDS[m].map(([, l]) => `<span>${l}</span>`).join("")}<span></span></div>`;
  return `<article class="card ex" data-k="${esc(k)}" data-i="${idx}">
    <div class="ex-title"><b>${esc(ex.n)}</b>${ex.ss || ex.p ? `<span class="pb ${ex.ss ? "ss" : ex.p}">${esc(ex.ss || ex.p)}</span>` : ""}</div>
    <div class="tags">${ex.s === 1 ? "" : `<span class="tag">${plannedSets(ex)}${deloadNow && plannedSets(ex) !== ex.s ? ` of ${ex.s}` : ""} ${unit}</span>`}<span class="tag">${amount}</span>${ex.rest ? `<span class="tag muted">plan rest ${esc(ex.rest)}</span>` : ""}</div>
    <div class="note">${esc(ex.note)}</div>
    ${lastHtml}${targetHtml}
    <div class="sets">
      ${head}
      ${sets.map((s, i) => setRow(i, s, prevFor(i), ex)).join("")}
    </div>
    <div class="rest"${ex.norest ? " hidden" : ""}>
      <span class="rest-l">Rest</span>
      <button class="rbtn" data-act="restminus" aria-label="Less rest">−</button>
      <span class="rest-v num">${fmtDur(restFor(ex))}</span>
      <button class="rbtn" data-act="restplus" aria-label="More rest">+</button>
      <button class="rest-go" data-act="restgo">▶ Start</button>
      <div class="rest-bar"><span></span></div>
    </div>
    <div class="ex-actions">
      ${ex.s === 1 ? "" : `<button class="btn ghost small" data-act="addset">+ Set</button>
      <button class="btn ghost small" data-act="delset">− Set</button>`}
      ${ex.cue ? `<button class="btn ghost small" data-act="cues">Cues</button>` : ""}
      <button class="btn ghost small" data-act="hist">History</button>
    </div>
    <div class="ex-extra" hidden></div>
  </article>`;
}

function nextDayIdx() {
  const core = PLAN.map((d, i) => [d, i]).filter(([d]) => !d.optional);
  const latest = sortedSessions().find(s => core.some(([d]) => d.id === s.day));
  if (!latest) return -1;
  const pos = core.findIndex(([d]) => d.id === latest.day);
  return core[(pos + 1) % core.length][1];
}

function renderEx(v) {
  if (!PLAN[ui.day]) ui.day = 0;
  const day = PLAN[ui.day];
  const nextIdx = nextDayIdx();
  const chips = PLAN.map((d, i) => {
    const ld = lastDone(d.id);
    const label = db.drafts[d.id] ? "in progress" : i === nextIdx ? "up next" : ld ? relDay(ld) : d.optional ? "optional" : "–";
    const name = d.optional && /hyrox/i.test(d.focus) ? "HYROX" : d.name;
    return `<button class="chip ${i === ui.day ? "on" : ""}" data-act="day" data-day="${i}">${esc(name)}<small>${label}</small></button>`;
  }).join("");
  const draft = db.drafts[day.id];
  const wDate = (draft && draft.date) || todayStr();
  const wk = weekOf(wDate);
  deloadNow = deloadFor(wk);
  const visible = day.ex.map((e, i) => [e, i]);
  const ph = wk ? PROGRAM.phase(wk) : null;
  const WARM_LINK = { lower: "Lower-body warm-up →", upper: "Upper-body warm-up →", cardio: "Mobility →" };
  const ld = lastDone(day.id);
  const recent = sortedSessions().slice(0, 20);
  const nameOf = id => { const d = PLAN.find(x => x.id === id); return d ? `${d.name} · ${d.focus}` : "Old plan"; };

  v.innerHTML = `
    <div class="chips">${chips}</div>
    <div class="card dayhead">
      <div class="dh-top">
        <div><h2>${esc(day.name)} · ${esc(day.weekday || "")}</h2><p class="sub">${esc(day.focus)}</p></div>
        <span class="num prog" id="prog"></span>
      </div>
      ${db.program.start
        ? `<div class="week-row"><span class="tag">${wk ? (wk > PROGRAM.weeks ? "Programme done" : `Week ${wk} of ${PROGRAM.weeks}`) : "Before Week 1"}</span>${ph && wk <= PROGRAM.weeks ? `<span class="tag ${wk === PROGRAM.deloadWeek ? "warn" : "muted"}">${esc(ph.name)} · ${esc(ph.food)}</span>` : ""}</div>`
        : `<div class="week-set"><label class="field">When did Week 1 start? Zym then shows your week and switches on the Week 8 deload<input type="date" id="progStart"></label></div>`}
      ${day.info ? `<p class="day-info">${esc(day.info)}</p>` : ""}
      <div class="dh-row">
        <label class="field grow">Workout date<input type="date" id="wDate" value="${wDate}"></label>
        <div class="field"><span>Last done</span><div class="lastdone">${ld ? `${fmtDate(ld)} · ${relDay(ld)}` : "Not yet"}</div></div>
      </div>
      <div class="dh-row between">
        <label class="toggle"><input type="checkbox" id="deload" ${deloadNow ? "checked" : ""}> Deload week</label>
        <a href="#" data-act="gowarm">${WARM_LINK[day.warm] || "Warm-up →"}</a>
      </div>
    </div>
    <p class="sub hint">${deloadNow ? `<b>Deload:</b> ${esc(PROGRAM.deloadNote)} Only the "Keep" sets are shown.` : "Grey numbers are what you did last time. Type over them, or tap ✓ to repeat them. ✓ also starts that exercise's rest timer. Target 1–2 reps in reserve."}</p>
    ${visible.map(([e, i]) => (e.block ? `<h3 class="block-title">${esc(e.block)}</h3>` : "") + exCard(day, e, i)).join("")}
    <div class="card session">
      ${day.warm === "cardio" ? "" : `<label class="field">Session RIR (average, target 1–2)<input type="number" id="sRir" inputmode="decimal" step="0.5" min="0" max="5" placeholder="e.g. 1.5" value="${esc(draft && draft.rir != null ? draft.rir : "")}"></label>`}
      <label class="field">${day.warm === "cardio" ? "Notes (machine used, how it felt)" : "Session notes / progression cues"}<textarea id="sNotes" rows="2" placeholder="Optional">${esc((draft && draft.notes) || "")}</textarea></label>
    </div>
    <div class="finish">
      <button class="btn ghost" data-act="discard">Discard</button>
      <button class="btn primary" data-act="finish">Finish &amp; save</button>
    </div>
    <details class="card"><summary>Training rules</summary><ul>${RULES.map(r => `<li>${esc(r)}</li>`).join("")}</ul></details>
    ${EXTRA_DAYS.map(d => `<details class="card"><summary>${esc(d.t)}</summary><p class="sub" style="margin-top:8px">${esc(d.d)}</p></details>`).join("")}
    <details class="card"><summary>Workout history (${db.sessions.length})</summary>
      ${recent.length ? `<div class="entries">${recent.map(s => `<div class="entry">${dateTile(s.date)}<div class="e-main"><b>${esc(nameOf(s.day))}</b><small>${weekOf(s.date) ? `Wk ${weekOf(s.date)} · ` : ""}${s.ex.reduce((a, e) => a + e.sets.length, 0)} sets${s.vol ? ` · ${Math.round(s.vol).toLocaleString()} kg` : ""}${s.dur ? " · " + fmtDurLong(s.dur) : ""}${s.rir != null ? ` · RIR ${s.rir}` : ""}</small>${s.notes ? `<small class="e-note">${esc(s.notes)}</small>` : ""}</div><button class="del" data-act="delsession" data-id="${s.id}" aria-label="Delete">×</button></div>`).join("")}</div>` : `<div class="empty">No workouts saved yet.</div>`}
    </details>`;
  updateProgress();
}

function updateProgress() {
  const p = $("#prog");
  if (p) p.textContent = `${$$(".set.done").length}/${$$(".set").length} sets`;
}

const rowRaw = (row, f) => { const el = $("." + f, row); return el ? el.value : ""; };
function syncCard(card) {
  const d = ensureDraft(PLAN[ui.day].id);
  d.ex[card.dataset.k] = $$(".set", card).map(r => ({ w: rowRaw(r, "w"), r: rowRaw(r, "r"), t: rowRaw(r, "t"), mn: rowRaw(r, "mn"), hr: rowRaw(r, "hr"), done: r.classList.contains("done") }));
  save("drafts");
}

function onTick(card, row) {
  const ex = PLAN[ui.day].ex[+card.dataset.i];
  const m = modeOf(ex);
  if (row.classList.contains("done")) {
    row.classList.remove("done");
    syncCard(card); updateProgress();
    return;
  }
  const el = f => $("." + f, row);
  const raw = f => { const e = el(f); return !e ? "" : e.value !== "" ? e.value : e.dataset.p; };
  const set = {};
  if (m === "wr" || m === "kg") {
    let w = parseFloat(raw("w"));
    if (!(w >= 0)) { if (m === "kg") { el("w").focus(); toast("Enter the weight first"); return; } w = 0; }
    set.w = w; el("w").value = w;
  }
  if (m === "wr" || m === "reps" || m === "sec") {
    const r = parseInt(raw("r"), 10);
    if (!(r > 0)) { el("r").focus(); toast(m === "sec" ? "Enter the seconds first" : "Enter your reps first"); return; }
    set.r = r; el("r").value = r;
  }
  if (m === "zone2") {
    const mn = parseFloat(raw("mn")), hr = parseInt(raw("hr"), 10);
    if (!(mn > 0)) { el("mn").focus(); toast("Enter your minutes first"); return; }
    set.mn = mn; el("mn").value = fmtNum(mn);
    if (hr > 0) { set.hr = hr; el("hr").value = hr; }
  }
  if (m === "time") {
    const t = parseTime(raw("t"));
    if (!(t > 0)) { el("t").focus(); toast("Enter a time like 1:52 or 1.52"); return; }
    set.t = t; el("t").value = fmtDur(t);
  }
  const prev = bestSet(ex);
  row.classList.add("done");
  // first time doing this: carry numbers to the next empty row
  const next = row.nextElementSibling;
  if (next && next.classList.contains("set")) {
    FIELDS[m].forEach(([f]) => {
      const n = $("." + f, next);
      if (n && !n.value && !n.dataset.p) { const val = f === "t" ? fmtDur(set.t) : f === "w" ? fmtNum(set.w) : f === "mn" ? fmtNum(set.mn) : f === "hr" ? String(set.hr ?? "") : String(set.r); n.placeholder = val; n.dataset.p = val; }
    });
  }
  syncCard(card); updateProgress();
  const score = setScore(ex, set);
  if (prev && !isNaN(score) && score > prev.v + 0.01) toast(`🏆 New best: ${fmtSet(ex, set)}`, 3000);
  startTimer(card.dataset.k, restFor(ex), ex.n);
}

function toSavedSet(ex, s) {
  switch (modeOf(ex)) {
    case "kg": return s.w !== "" && +s.w >= 0 ? { w: +s.w } : null;
    case "reps": return +s.r > 0 ? { r: +s.r } : null;
    case "time": { const t = parseTime(s.t); return t > 0 ? { t } : null; }
    case "check": return { d: 1 };
    case "sec": return +s.r > 0 ? { r: +s.r } : null;
    case "zone2": return +s.mn > 0 ? (+s.hr > 0 ? { mn: +s.mn, hr: +s.hr } : { mn: +s.mn }) : null;
    default: return +s.r > 0 ? { w: +s.w || 0, r: +s.r } : null;
  }
}

function finishWorkout() {
  const day = PLAN[ui.day];
  const d = db.drafts[day.id];
  if (!d || !d.ex) { toast("Nothing logged yet"); return; }
  let ticked = 0, all = 0;
  const ex = [];
  day.ex.forEach(e => {
    const k = keyOf(e.n);
    const rows = d.ex[k] || [];
    all += rows.length;
    const sets = rows.filter(s => s.done).map(s => toSavedSet(e, s)).filter(Boolean);
    ticked += sets.length;
    if (sets.length) ex.push({ k, n: e.n, sets });
  });
  if (!ex.length) { toast("Tick at least one set before saving"); return; }
  if (ticked < all && !confirm(`${ticked} of ${all} sets are ticked. Save only the ticked sets?`)) return;
  const date = d.date || todayStr();
  const vol = ex.reduce((a, e) => a + e.sets.reduce((b, st) => b + (st.w > 0 && st.r > 0 ? st.w * st.r : 0), 0), 0);
  const session = { id: uid(), day: day.id, date, ts: Date.now(), dur: date === todayStr() ? Math.round((Date.now() - d.start) / 1000) : 0, ex };
  if (vol > 0) session.vol = Math.round(vol);
  if (d.rir !== undefined && d.rir !== "" && !isNaN(+d.rir)) session.rir = +d.rir;
  if (d.notes && d.notes.trim()) session.notes = d.notes.trim();
  if (deloadNow) session.deload = true;
  db.sessions.push(session);
  delete db.drafts[day.id];
  save("sessions"); save("drafts");
  stopTimer();
  toast(`Saved ${day.name} for ${fmtDate(date)}: ${ticked} sets${vol > 0 ? ` · ${Math.round(vol).toLocaleString()} kg` : ""} 💪`);
  render(); scrollTo(0, 0);
}

function toggleExtra(card, kind) {
  const box = $(".ex-extra", card);
  if (!box.hidden && box.dataset.kind === kind) { box.hidden = true; return; }
  box.dataset.kind = kind; box.hidden = false;
  const ex = PLAN[ui.day].ex[+card.dataset.i];
  if (kind === "cues") {
    const item = cueById(ex.cue);
    box.innerHTML = item ? `<b>${esc(item.n)}</b>${cueHtml(item)}` : "No cues for this one.";
  } else {
    const hist = historyFor(card.dataset.k).slice(0, 10);
    const best = bestSet(ex);
    box.innerHTML = hist.length
      ? `${best ? `<p class="sub">Best: <span class="pr">${fmtSet(ex, best.s)}</span> on ${fmtDate(best.date)}</p>` : ""}
         <table><tr><th>Date</th><th>${modeOf(ex) === "wr" ? "kg × reps" : "Logged"}</th></tr>${hist.map(h => `<tr><td>${fmtDate(h.date)}</td><td class="num">${h.sets.map(s => fmtSet(ex, s)).join(" · ")}</td></tr>`).join("")}</table>`
      : "No history yet. Finish a workout to start tracking.";
  }
}

// ---------- per-exercise rest timer ----------
let timer = store.get(KEYS.timer, null); // {k, end, total, n}
let tInt = null, wakeLock = null, actx = null;

function unlockAudio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
  } catch { /* audio not available */ }
}
function beep() {
  if (!actx) return;
  const t0 = actx.currentTime;
  [0, 0.35, 0.7].forEach((o, i) => {
    const osc = actx.createOscillator(), g = actx.createGain();
    osc.frequency.value = i === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, t0 + o);
    g.gain.exponentialRampToValueAtTime(0.4, t0 + o + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o + 0.25);
    osc.connect(g).connect(actx.destination);
    osc.start(t0 + o); osc.stop(t0 + o + 0.3);
  });
}
async function requestWake() {
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    }
  } catch { /* not allowed */ }
}
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch { /* ignore */ } wakeLock = null; }

function startTimer(k, sec, n) {
  timer = { k, end: Date.now() + sec * 1000, total: sec, n };
  store.set(KEYS.timer, timer);
  unlockAudio(); requestWake();
  clearInterval(tInt); tInt = setInterval(paintTimer, 250);
  paintTimer();
}
function stopTimer() {
  clearInterval(tInt); timer = null; store.set(KEYS.timer, null);
  releaseWake(); paintTimer();
}
function paintTimer() {
  const left = timer ? Math.max(0, (timer.end - Date.now()) / 1000) : 0;
  $$(".ex").forEach(card => {
    const go = $(".rest-go", card), bar = $(".rest-bar span", card);
    if (!go) return;
    const mine = timer && card.dataset.k === timer.k;
    card.classList.toggle("resting", !!mine);
    go.textContent = mine ? `■ ${fmtDur(Math.ceil(left))}` : "▶ Start";
    bar.style.width = mine ? Math.min(100, 100 * (1 - left / timer.total)) + "%" : "0";
  });
  const tab = $('#tabs [data-tab="ex"] span');
  if (tab) tab.textContent = timer ? fmtDur(Math.ceil(left)) : "Exercises";
  if (timer && left <= 0) timerDone();
}
function timerDone() {
  const k = timer.k, n = timer.n;
  clearInterval(tInt); timer = null; store.set(KEYS.timer, null); releaseWake();
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 600]);
  beep();
  toast(`Rest over · ${n} 💪`, 3500);
  paintTimer();
  const card = $$(".ex").find(c => c.dataset.k === k);
  if (card) { card.classList.add("rest-done"); setTimeout(() => card.classList.remove("rest-done"), 3000); }
}
function adjustRest(card, delta) {
  const ex = PLAN[ui.day].ex[+card.dataset.i];
  const k = card.dataset.k;
  const val = Math.min(600, Math.max(15, restFor(ex) + delta));
  db.rest[k] = val; save("rest");
  $(".rest-v", card).textContent = fmtDur(val);
  if (timer && timer.k === k) {
    timer.end += delta * 1000; timer.total = Math.max(1, timer.total + delta);
    store.set(KEYS.timer, timer); paintTimer();
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && timer) { requestWake(); paintTimer(); }
});

// ---------- movement (Exercise Technique Cues & Reference Guide) ----------
function cueById(id) {
  for (const sec of MOVEMENT.sections) for (const it of sec.items) if (it.id === id) return it;
  return null;
}
const cueSteps = c => c.split(/;\s+|\.\s+(?=[A-Z])/).map(x => x.trim().replace(/\.$/, "")).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1));
const cueHtml = it => `<ul class="steps">${cueSteps(it.c).map(x => `<li>${esc(x)}</li>`).join("")}</ul><a class="demo" href="${esc(it.url)}" target="_blank" rel="noopener">▶ Watch demos</a>`;

function renderMove(v) {
  v.innerHTML = `<p class="sub">${esc(MOVEMENT.intro)}</p>
    <input class="search" id="cueSearch" type="search" placeholder="Search an exercise: row, curl, squat…" value="${esc(ui.cueQ || "")}">
    <div id="cueList"></div>`;
  const usedBy = id => PLAN.filter(d => d.ex.some(e => e.cue === id)).map(d => `${d.name} · ${(d.weekday || "").slice(0, 3)}`);
  const draw = () => {
    const q = (ui.cueQ || "").trim().toLowerCase();
    const hit = it => !q || `${it.n} ${it.c} ${usedBy(it.id).join(" ")}`.toLowerCase().includes(q);
    let html = "";
    for (const sec of MOVEMENT.sections) {
      const items = sec.items.filter(hit);
      if (!items.length) continue;
      html += `<h2>${esc(sec.title)}</h2><div class="card cue-card">${items.map(it => {
        const days = usedBy(it.id);
        return `<details class="cue-item"${q ? " open" : ""}><summary><span><b>${esc(it.n)}</b>${days.length ? `<em>${esc(days.join(" · "))}</em>` : `<em class="alt">Alternative</em>`}</span></summary>${cueHtml(it)}</details>`;
      }).join("")}</div>`;
    }
    if (!html) html = `<div class="empty">No exercise matches “${esc(q)}”.</div>`;
    if (!q) html += `<h2>General technique and safety rules</h2><div class="card"><ul class="rules">${MOVEMENT.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>`;
    $("#cueList").innerHTML = html;
  };
  $("#cueSearch").addEventListener("input", e => { ui.cueQ = e.target.value; draw(); });
  draw();
}

// ---------- warm-up (read only) ----------
function renderWarm(v) {
  const idx = ui.warmDay ?? ui.day;
  const day = PLAN[idx] || PLAN[0];
  const blocks = WARMUP.blocks.filter(b => b.days.includes(day.id));
  const blocksHtml = blocks.map(b => {
    const drills = b.drills.filter(d => !d.only || d.only === day.id);
    return `<div class="card">
      <div class="block-h"><h3>${esc(b.title)}</h3><span class="tag">${esc(b.when)}</span></div>
      ${drills.map((d, i) => `<div class="drill">
          <span class="dnum">${i + 1}</span>
          <div><div class="dn">${esc(d.n)}</div><div class="dd">${esc(d.dose)}</div><div class="dc">${esc(d.cue)}</div><div class="dw">${esc(d.why)}</div></div>
        </div>`).join("")}
    </div>`;
  }).join("");
  v.innerHTML = `
    <div class="chips">${PLAN.map((d, i) => `<button class="chip ${i === idx ? "on" : ""}" data-act="warmday" data-day="${i}">${esc(d.name)}<small>${{ lower: "lower body", upper: "upper body", cardio: "mobility" }[d.warm] || ""}</small></button>`).join("")}</div>
    <p class="sub">${esc(WARMUP.intro)}</p>
    ${blocksHtml}
    <button class="btn primary block" data-act="gotoex" data-day="${idx}">Go to ${esc(day.name)} workout →</button>
    <h2>Off-day and after training</h2>
    <details class="card"><summary>${esc(WARMUP.stretches.title)}</summary><p class="sub">${esc(WARMUP.stretches.when)}</p><ul>${WARMUP.stretches.items.map(s => `<li>${esc(s)}</li>`).join("")}</ul></details>
    <details class="card"><summary>Daily habits (2 min)</summary><ul>${WARMUP.habits.map(s => `<li>${esc(s)}</li>`).join("")}</ul></details>
    <details class="card"><summary>Check your progress</summary><ul>${WARMUP.progress.map(s => `<li>${esc(s)}</li>`).join("")}</ul></details>`;
}

// ---------- running ----------
const runMin = r => (r.min != null ? r.min : r.sec ? Math.round(r.sec / 6) / 10 : null);

function renderRun(v) {
  const runs = [...db.runs].sort((a, b) => (b.date + (b.ts || b.id)).localeCompare(a.date + (a.ts || a.id)));
  const last = runs[0];
  const lm = last ? runMin(last) : null;
  v.innerHTML = `
    <div class="card form">
      <h3>Log a run</h3>
      <div class="grid2">
        <label class="field span2">Date<input type="date" id="runDate" value="${todayStr()}"></label>
        <label class="field">Minutes<input type="number" id="runMin" inputmode="decimal" step="0.1" min="0" placeholder="${lm != null ? fmtNum(lm) : "30"}"></label>
        <label class="field">Speed (km/h)<input type="number" id="runSpeed" inputmode="decimal" step="0.1" min="0" placeholder="${last && last.speed ? fmtNum(last.speed) : "10"}"></label>
      </div>
      <button class="btn primary block" data-act="saverun">Save run</button>
    </div>
    <h2 class="list-h">Runs <span>${runs.length}</span></h2>
    ${runs.length ? `<div class="entries">${runs.map((r, i) => `<div class="entry ${i === 0 ? "latest" : ""}">
        ${dateTile(r.date)}
        <div class="e-main"><b>${fmtNum(runMin(r))} min</b><small>${i === 0 ? "Latest · " : ""}${relDay(r.date)}</small></div>
        <div class="e-side"><b>${r.speed ? fmtNum(r.speed) : "–"}</b><small>km/h</small></div>
        <button class="del" data-act="delrun" data-id="${r.id}" aria-label="Delete">×</button>
      </div>`).join("")}</div>` : `<div class="card empty">No runs logged yet.</div>`}`;
}

function saveRun() {
  const date = $("#runDate").value || todayStr();
  const min = parseFloat($("#runMin").value), speed = parseFloat($("#runSpeed").value);
  if (!(min > 0)) { $("#runMin").focus(); toast("Enter your minutes"); return; }
  db.runs.push({ id: uid(), ts: Date.now(), date, min, speed: speed > 0 ? speed : null });
  save("runs");
  toast(`Run saved: ${fmtNum(min)} min 🏃`);
  render();
}

// ---------- body ----------
function renderBody(v) {
  const list = [...db.body].sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")));
  const last = list[0];
  const cell = x => (x == null || x === "" ? "–" : fmtNum(x));
  v.innerHTML = `
    <div class="card form">
      <h3>Log body assessment</h3>
      <div class="grid2">
        <label class="field">Date<input type="date" id="bodyDate" value="${todayStr()}"></label>
        <label class="field">Time<input type="time" id="bodyTime" value="${nowTime()}"></label>
        <label class="field">Weight kg<input type="number" id="bodyW" inputmode="decimal" step="0.1" min="0" placeholder="${last && last.w ? fmtNum(last.w) : "80.0"}"></label>
        <label class="field">BMI<input type="number" id="bodyBmi" inputmode="decimal" step="0.1" min="0" placeholder="${last && last.bmi ? fmtNum(last.bmi) : "25.0"}"></label>
      </div>
      <button class="btn primary block" data-act="savebody">Save entry</button>
    </div>
    <h2 class="list-h">Entries <span>${list.length}</span></h2>
    ${list.length ? `<div class="entries">${list.map((e, i) => `<div class="entry ${i === 0 ? "latest" : ""}">
        ${dateTile(e.date)}
        <div class="e-main"><b>${cell(e.w)} kg</b><small>${i === 0 ? "Latest · " : ""}${esc(e.time || "")}</small></div>
        <div class="e-side"><b>${cell(e.bmi)}</b><small>BMI</small></div>
        <button class="del" data-act="delbody" data-id="${e.id}" aria-label="Delete">×</button>
      </div>`).join("")}</div>` : `<div class="card empty">No entries yet.</div>`}`;
}

function saveBody() {
  const w = parseFloat($("#bodyW").value), bmi = parseFloat($("#bodyBmi").value);
  if (!(w > 0) && !(bmi > 0)) { toast("Enter your weight or BMI"); return; }
  const date = $("#bodyDate").value || todayStr();
  const time = $("#bodyTime").value || nowTime();
  db.body.push({ id: uid(), date, time, w: w > 0 ? w : null, bmi: bmi > 0 ? bmi : null });
  save("body");
  toast("Entry saved");
  render();
}

// ---------- delegated events ----------
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("button[data-tab]");
  if (b) setTab(b.dataset.tab);
});

$("#view").addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (!a) return;
  const act = a.dataset.act;
  const card = a.closest(".ex");
  switch (act) {
    case "day": ui.day = +a.dataset.day; ui.warmDay = null; saveUi(); render(); break;
    case "tick": onTick(card, a.closest(".set")); break;
    case "restgo": {
      const ex = PLAN[ui.day].ex[+card.dataset.i];
      if (timer && timer.k === card.dataset.k) stopTimer(); else startTimer(card.dataset.k, restFor(ex), ex.n);
      break;
    }
    case "restminus": adjustRest(card, -15); break;
    case "restplus": adjustRest(card, 15); break;
    case "addset": {
      const rows = $$(".set", card), last = rows[rows.length - 1];
      const ex = PLAN[ui.day].ex[+card.dataset.i];
      const rv = f => { const el = last && $("." + f, last); return el ? (el.value || el.dataset.p) : ""; };
      const lw = rv("w"), lr = rv("r"), lt = rv("t"), lm = rv("mn"), lh = rv("hr");
      const prev = [lw, lr, lt, lm, lh].some(x => x !== "") ? { w: lw !== "" ? +lw : NaN, r: lr !== "" ? +lr : NaN, t: parseTime(lt), mn: +lm, hr: +lh } : null;
      $(".sets", card).insertAdjacentHTML("beforeend", setRow(rows.length, { w: "", r: "", t: "", mn: "", hr: "", done: false }, prev, ex));
      syncCard(card); updateProgress(); break;
    }
    case "delset": {
      const rows = $$(".set", card);
      if (rows.length > 1) { rows[rows.length - 1].remove(); syncCard(card); updateProgress(); }
      break;
    }
    case "cues": case "hist": toggleExtra(card, act); break;
    case "finish": finishWorkout(); break;
    case "discard": {
      const id = PLAN[ui.day].id;
      if (db.drafts[id] && confirm("Discard this workout's logged sets?")) { delete db.drafts[id]; save("drafts"); stopTimer(); render(); }
      break;
    }
    case "delsession":
      if (confirm("Delete this workout from history?")) { db.sessions = db.sessions.filter(s => s.id !== a.dataset.id); save("sessions"); render(); }
      break;
    case "gowarm": e.preventDefault(); ui.warmDay = ui.day; setTab("warm"); break;
    case "warmday": ui.warmDay = +a.dataset.day; saveUi(); render(); break;
    case "gotoex": ui.day = +a.dataset.day; ui.warmDay = null; setTab("ex"); break;
    case "saverun": saveRun(); break;
    case "delrun":
      if (confirm("Delete this run?")) { db.runs = db.runs.filter(r => r.id !== a.dataset.id); save("runs"); render(); }
      break;
    case "savebody": saveBody(); break;
    case "delbody":
      if (confirm("Delete this entry?")) { db.body = db.body.filter(x => x.id !== a.dataset.id); save("body"); render(); }
      break;
  }
});

$("#view").addEventListener("input", e => {
  const t = e.target;
  if (t.closest(".set")) syncCard(t.closest(".ex"));
  if (t.id === "sRir" || t.id === "sNotes") {
    const d = ensureDraft(PLAN[ui.day].id);
    if (t.id === "sRir") d.rir = t.value; else d.notes = t.value;
    save("drafts");
  }
});

$("#view").addEventListener("change", e => {
  const t = e.target;
  if (t.id === "deload") {
    const wd = $("#wDate");
    ui.deload = t.checked; ui.deloadWeek = weekOf((wd && wd.value) || todayStr());
    saveUi(); render();
  }
  if (t.id === "progStart" && t.value) { db.program = { start: t.value }; save("program"); toast("Programme start saved"); render(); }
  if (t.id === "wDate") {
    const d = ensureDraft(PLAN[ui.day].id);
    d.date = t.value || todayStr();
    save("drafts"); render();
  }
});

// ---------- settings ----------
const dlg = $("#settings");
$("#settingsBtn").addEventListener("click", () => {
  $("#version").textContent = `Zym v${VERSION}`;
  $("#setStart").value = db.program.start || "";
  updateInstallUi();
  dlg.showModal();
});

$("#setStart").addEventListener("change", e => {
  db.program = { start: e.target.value || null }; save("program"); render();
  toast(e.target.value ? `Week 1 starts ${fmtDate(e.target.value, true)}` : "Programme start cleared");
});

// ---------- install ----------
let deferredPrompt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; updateInstallUi(); });
window.addEventListener("appinstalled", () => { deferredPrompt = null; toast("Zym installed 🎉"); updateInstallUi(); });
function updateInstallUi() {
  const s = $("#installStatus"), b = $("#installBtn");
  b.hidden = !deferredPrompt;
  s.textContent = isStandalone() ? "Running as an installed app ✓"
    : deferredPrompt ? "Chrome is ready to install Zym. Tap Install."
    : location.protocol !== "https:" ? "Install only works from your https://…github.io address."
    : "Chrome hasn't offered install yet. Tap Check setup to see why.";
}
$("#installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice.catch(() => {});
  deferredPrompt = null; updateInstallUi();
});
$("#checkBtn").addEventListener("click", async () => {
  const box = $("#checkOut");
  box.hidden = false; box.textContent = "Checking…";
  const files = ["manifest.webmanifest", "sw.js", "icon-192.png", "icon-512.png", "maskable-512.png"];
  const res = await Promise.all(files.map(async f => {
    try { const r = await fetch(`${f}?check=${Date.now()}`, { cache: "no-store" }); return [f, r.ok]; } catch { return [f, false]; }
  }));
  let swOk = false;
  try { swOk = "serviceWorker" in navigator && !!(await navigator.serviceWorker.getRegistration()); } catch { /* ignore */ }
  const https = location.protocol === "https:";
  const lines = [["https address", https], ...res, ["offline worker registered", swOk]];
  const missing = res.filter(([, ok]) => !ok).map(([f]) => f);
  let tip;
  if (!https) tip = "Open the app from your https://<username>.github.io/<repo>/ address in Chrome.";
  else if (missing.length) tip = `Upload ${missing.join(", ")} to the same place as index.html in your GitHub repo, wait 2 minutes, then reload.`;
  else if (isStandalone()) tip = "All good. You're already using the installed app.";
  else if (deferredPrompt) tip = "All good. Tap Install above.";
  else tip = "Files look right. Make sure you opened the link in the Chrome app itself (not inside Gmail, GitHub or another app, and not Incognito). Reload the page once, wait a few seconds, then check ⋮ → Install app / Add to home screen. On a work-managed phone, your admin may block installs: try your personal Chrome profile. If Zym was installed before, uninstall the old one first.";
  box.innerHTML = lines.map(([n, ok]) => `<div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${esc(n)}</div>`).join("") + `<p>${esc(tip)}</p>`;
});
$("#exportBtn").addEventListener("click", () => {
  const data = {};
  DATA_KEYS.forEach(k => { data[k] = db[k]; });
  const blob = new Blob([JSON.stringify({ app: "zym", version: VERSION, exported: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `zym-backup-${todayStr()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Backup downloaded");
});
$("#importFile").addEventListener("change", async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (j.app !== "zym" || !j.data) throw new Error("bad file");
    if (!confirm("Replace all current data with this backup?")) return;
    DATA_KEYS.forEach(k => { if (k in j.data) { db[k] = j.data[k]; save(k); } });
    dlg.close(); render(); toast("Backup restored");
  } catch { toast("That file is not a Zym backup"); }
  e.target.value = "";
});
$("#wipeBtn").addEventListener("click", () => {
  if (!confirm("Erase ALL Zym data on this phone? This cannot be undone.")) return;
  if (!confirm("Really erase everything? Export a backup first if unsure.")) return;
  Object.keys(localStorage).filter(k => k.startsWith("zym_")).forEach(k => localStorage.removeItem(k));
  location.reload();
});

// ---------- boot ----------
localStorage.removeItem("zym_warm"); // warm-up no longer tracks ticks
if (timer) {
  if (timer.end > Date.now() && timer.k) { tInt = setInterval(paintTimer, 250); }
  else { timer = null; store.set(KEYS.timer, null); }
}
render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
