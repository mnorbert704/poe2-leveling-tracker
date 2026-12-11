// Replays the zone changes from PoE2's Client.txt through the route page's own auto-track code.
// usage: node replay.mjs <site/index.html> <Client.txt> [--trace N]
import { JSDOM } from "jsdom";
import fs from "node:fs";

const [page, logPath, ...rest] = process.argv.slice(2);
const traceRun = rest[0] === "--trace" ? +rest[1] : 0;
let html = fs.readFileSync(page, "utf8").replace(/\r\n/g, "\n");
// Test hook: expose the page's internals without changing how they work.
const anchor = "views();render();\n}";
if (!html.includes(anchor)) throw new Error("hook anchor not found");
html = html.replace(anchor, "views();render();window.__t={feed:t=>feed(t,false),S:()=>S,all,order,reset:()=>{S={log:[],n:3};save();render()}};\n}");

const errors = [];
const dom = new JSDOM(html, {
  runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/",
  beforeParse(w) {
    w.ResizeObserver = class { observe() {} };
    w.matchMedia = () => ({ matches: false, addEventListener() {} });
    w.addEventListener("error", e => errors.push(e.message));
  },
});
const T = dom.window.__t;
if (!T) { console.log("Page script failed:", errors); process.exit(1); }
const nowCard = () => T.order()[0];
const norm = n => n.toLowerCase().trim().replace(/^the /, "");
// Zone name → its steps (the Cemetery has two: the dungeons, then Lachlann).
const routeIdx = new Map();
T.all.forEach((s, k) => { const n = norm(s.z.n); routeIdx.set(n, [...(routeIdx.get(n) || []), k]); });
const LACH = "a1-cemetery-of-the-eternals-lachlann";

const scenes = [];
for (const ln of fs.readFileSync(logPath, "utf8").split(/\r?\n/)) {
  const m = /^(\d{4}\/\d\d\/\d\d \d\d:\d\d:\d\d).*\[SCENE\] Set Source \[([^\]]+)\]/.exec(ln);
  if (m && !m[2].startsWith("(")) scenes.push({ t: m[1], z: m[2].trim() });
}
const runs = [];
let cur = null;
for (const s of scenes) {
  if (s.z === "The Riverbank" && (!cur || cur.last !== "The Riverbank")) { cur = { ev: [] }; runs.push(cur); }
  if (cur) { cur.ev.push(s); cur.last = s.z; }
}
console.log(`Log: ${scenes.length} zone changes, ${runs.length} campaign runs (each starts at The Riverbank).\n`);

let totalEarly = 0, totalMismatch = 0, totalEntries = 0;
runs.forEach((run, ri) => {
  T.reset();
  const firstVisit = new Map();
  const early = [], mismatch = [];
  let tombSeen = false;
  let marks = 0;
  for (const s of run.ev) {
    const key = norm(s.z);
    if (key === "tomb of the consort") tombSeen = true;
    if (!firstVisit.has(key)) firstVisit.set(key, s.t);
    const before = new Set(Object.keys(T.S()).filter(k => T.S()[k] === true));
    T.feed(`${s.t} 1 2 [INFO Client 1] [SCENE] Set Source [${s.z}]\n`);
    const added = Object.keys(T.S()).filter(k => T.S()[k] === true && !before.has(k));
    marks += added.length;
    for (const id of added) {
      const st = T.all.find(x => x.id === id);
      if (st.z.n.startsWith("Town")) continue;
      const fv = firstVisit.get(norm(st.z.n));
      if (!fv || fv > s.t) early.push(`${st.z.n} (entering ${s.z})`);
    }
    if (routeIdx.has(key)) {
      totalEntries++;
      const steps = routeIdx.get(key).map(k => T.all[k]), open = steps.filter(x => !T.S()[x.id]), n = nowCard();
      // The Now card should be one of this zone's open steps, unless they are all done.
      if (open.length && n && !open.some(x => x.id === n.id)) mismatch.push(`${s.t} in ${s.z}, Now card: ${n.z.n}`);
      // The Cemetery's Lachlann card only comes after you've been in the Tomb (the second dungeon).
      if (n && n.id === LACH && !tombSeen) mismatch.push(`${s.t} Lachlann card before the Tomb`);
      if (ri + 1 === traceRun) console.log(`    ${s.t.slice(5)} ${s.z.padEnd(26)} Now: ${n ? n.z.n : "-"} | Next: ${T.order().slice(1, 3).map(x => x.z.n).join(", ")}${added.length ? `  ✓ ${added.length} done` : ""}`);
    }
  }
  totalEarly += early.length; totalMismatch += mismatch.length;
  if (run.ev.length < 10) return;
  const lastRoute = [...firstVisit.keys()].filter(k => routeIdx.has(k)).map(k => routeIdx.get(k)[0]);
  const reach = Math.max(...lastRoute);
  const open = T.all.filter((s, k) => k < reach && !T.S()[s.id]).map(s => s.z.n);
  console.log(`=== Run ${ri + 1}: ${run.ev[0].t.slice(0, 10)} → ${run.ev.at(-1).t.slice(0, 10)} · ${run.ev.length} zone changes`);
  console.log(`  ${T.all.filter(s => T.S()[s.id]).length}/${T.all.length} steps done (${marks} by auto-track). Now card at the end: ${nowCard() ? nowCard().z.n : "-"}`);
  console.log(`  Marked done before you got there: ${early.length ? early.join("; ") : "none"}`);
  console.log(`  Now card not the zone you're in: ${mismatch.length ? mismatch.join("; ") : "never"}`);
  console.log(`  Left open behind you (never entered): ${open.length ? open.join(", ") : "none"}\n`);
});
console.log(`TOTAL: ${totalEntries} route-zone entries · early marks: ${totalEarly} · Now-card mismatches: ${totalMismatch}`);
if (errors.length) console.log("Page errors:", errors);
